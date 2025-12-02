import { initTRPC } from '@trpc/server';
import { z } from 'zod';
import { getSupabaseAdmin } from '../_lib/supabase';

const t = initTRPC.create();

export const router = t.router;
export const publicProcedure = t.procedure;

// Airtable helper functions
const AIRTABLE_API_KEY = process.env.VITE_AIRTABLE_API_KEY || '';
const AIRTABLE_BASE_ID = process.env.VITE_AIRTABLE_BASE_ID || '';

async function fetchAirtableTable(tableName: string): Promise<any[]> {
  if (!AIRTABLE_API_KEY || !AIRTABLE_BASE_ID) {
    console.warn('[Airtable] Missing API key or base ID for table:', tableName);
    return [];
  }

  try {
    const encodedTableName = encodeURIComponent(tableName);
    const response = await fetch(
      `https://api.airtable.com/v0/${AIRTABLE_BASE_ID}/${encodedTableName}`,
      {
        headers: {
          Authorization: `Bearer ${AIRTABLE_API_KEY}`,
        },
      }
    );

    if (!response.ok) {
      console.error('[Airtable] Failed to fetch', tableName, ':', response.statusText);
      return [];
    }

    const data = await response.json();
    return data.records || [];
  } catch (error) {
    console.error('[Airtable] Error fetching', tableName, ':', error);
    return [];
  }
}

async function fetchNPCs() {
  const records = await fetchAirtableTable('NPC');
  return records.map((record: any) => {
    const categoryLabel = (Array.isArray(record.fields.category_label) 
      ? record.fields.category_label[0] 
      : record.fields.category_label || "").trim();
    
    return {
      id: record.id,
      npc_id: String(record.fields.npc_id || record.id),
      name: record.fields.name || "Unknown",
      short_name: record.fields.short_name,
      photo_url: record.fields.photo_url || "",
      role: record.fields.role || "",
      bio: record.fields.bio || "",
      seal_url: record.fields.seal_url || "",
      show_on_homepage: record.fields.show_on_homepage || false,
      category_label: categoryLabel,
      scenario: Array.isArray(record.fields.scenario) ? record.fields.scenario : [],
      sort_order: record.fields.sort_order || 999,
    };
  }).filter((npc: any) => npc.photo_url);
}

async function fetchCategories() {
  const records = await fetchAirtableTable('CATEGORY');
  return records.map((record: any) => ({
    id: record.id,
    category_id: record.fields.category_id || "",
    category_label: (record.fields.category_label || "Unknown").trim(),
    icon_url: record.fields.icon_url || "",
    sort_order: record.fields.sort_order || 999,
    group_message_name: record.fields.group_message_name || "",
    group_message_event: record.fields.group_message_event || "",
  })).sort((a: any, b: any) => a.sort_order - b.sort_order);
}

async function fetchScenarios() {
  const records = await fetchAirtableTable('SCENARIO');
  return records.map((record: any) => ({
    id: record.id,
    scenario_id: record.fields.scenario_id || record.id,
    label: record.fields.label || "Unknown",
    simulation_id: record.fields.simulation_id || "",
    player: record.fields.player || "",
    player_title: record.fields.player_title || "",
  }));
}

async function fetchButtons() {
  const records = await fetchAirtableTable('BUTTON');
  return records.map((record: any) => ({
    id: record.id,
    button_id: String(record.fields.button_id || record.id),
    button_text: record.fields.button_text || "Unknown",
    trigger: record.fields.trigger || "",
    category_label: record.fields.category_label ? String(record.fields.category_label).trim() : "",
    interface: record.fields.interface || "",
    message_sent_to_bot: record.fields.message_sent_to_bot || "",
    active: record.fields.active !== false,
    bot_recipient: record.fields.bot_recipient || "",
    scenario: Array.isArray(record.fields.scenario) ? record.fields.scenario : [],
  })).filter((button: any) => button.active);
}

export const appRouter = router({
  // System routes
  system: router({
    healthcheck: publicProcedure.query(() => ({ status: 'ok', timestamp: new Date().toISOString() })),
  }),
  
  // Auth routes
  auth: router({
    me: publicProcedure.query(() => null),
    logout: publicProcedure.mutation(() => ({ success: true })),
  }),
  
  // Demo routes
  demo: router({
    submitRequest: publicProcedure
      .input(z.object({
        name: z.string(),
        email: z.string().email(),
        company: z.string().optional(),
        category: z.string(),
        message: z.string().optional(),
      }))
      .mutation(async ({ input }) => {
        console.log('Demo request received:', input);
        return { success: true };
      }),
  }),
  
  // Airtable routes - returns full data
  airtable: router({
    getConfig: publicProcedure.query(async () => {
      const [npc, category, scenario, button] = await Promise.all([
        fetchNPCs(),
        fetchCategories(),
        fetchScenarios(),
        fetchButtons(),
      ]);
      return { npc, category, scenario, button };
    }),
    getNpcsByScenario: publicProcedure
      .input(z.object({ scenarioId: z.string() }))
      .query(async ({ input }) => {
        const npcs = await fetchNPCs();
        return npcs.filter((npc: any) => npc.scenario?.includes(input.scenarioId));
      }),
    getNpcsByCategory: publicProcedure
      .input(z.object({ category: z.string() }))
      .query(async ({ input }) => {
        const npcs = await fetchNPCs();
        return npcs.filter((npc: any) => npc.category_label === input.category);
      }),
  }),
  
  // Messages routes (using Supabase)
  messages: router({
    clearAll: publicProcedure.mutation(async () => {
      try {
        const supabase = getSupabaseAdmin();
        const { error } = await supabase.from('messages').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        
        if (error) throw error;
        return { success: true, message: 'All messages cleared' };
      } catch (error) {
        console.error('Error clearing messages:', error);
        return { success: false, error: String(error) };
      }
    }),
    
    getByNpc: publicProcedure
      .input(z.object({
        npcName: z.string(),
        limit: z.number().default(50),
      }))
      .query(async ({ input }) => {
        try {
          const supabase = getSupabaseAdmin();
          const { data, error } = await supabase
            .from('messages')
            .select('*')
            .ilike('sender_name', `%${input.npcName}%`)
            .eq('message_type', 'private_message')
            .order('created_at', { ascending: false })
            .limit(input.limit);
          
          if (error) throw error;
          
          // Map to expected format
          return (data || []).map(msg => ({
            id: msg.id,
            vector: msg.message_type?.toUpperCase().replace('_', ' ') || 'PRIVATE MESSAGE',
            category: msg.sender_category,
            sender: msg.sender_name || '',
            senderRole: msg.sender_category,
            recipient: 'President',
            recipientRole: 'President of the United States',
            subject: '',
            content: msg.content,
            rawMessage: JSON.stringify(msg.raw_botpress_message),
            read: 0,
            createdAt: msg.created_at,
          }));
        } catch (error) {
          console.error('Error fetching NPC messages:', error);
          return [];
        }
      }),
    
    getConferenceRoom: publicProcedure
      .input(z.object({
        limit: z.number().default(50),
      }))
      .query(async ({ input }) => {
        try {
          const supabase = getSupabaseAdmin();
          
          // Try to fetch from extended messages table first
          const { data, error } = await supabase
            .from('messages')
            .select('*')
            .or('message_type.eq.command_link,message_type.eq.private_message,message_type.ilike.%uplink%')
            .order('created_at', { ascending: false })
            .limit(input.limit);
          
          if (error) throw error;
          
          // Map to expected format for ConferenceRoom component
          return (data || []).map(msg => ({
            id: msg.id,
            vector: msg.message_type?.toUpperCase().replace('_', ' ') || 'SECURE POTUS UPLINK',
            category: msg.sender_category,
            sender: msg.sender_name || '',
            senderRole: msg.sender_category || '',
            recipient: 'President',
            recipientRole: 'President of the United States',
            subject: '',
            content: msg.content,
            rawMessage: JSON.stringify(msg.raw_botpress_message),
            read: 0,
            createdAt: msg.created_at,
          }));
        } catch (error) {
          console.error('Error fetching conference room messages:', error);
          return [];
        }
      }),
  }),
});

export type AppRouter = typeof appRouter;
