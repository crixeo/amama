import { createClient, SupabaseClient } from '@supabase/supabase-js';

let supabaseAdmin: SupabaseClient | null = null;
let supabaseAnon: SupabaseClient | null = null;

export function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdmin) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_SERVICE_KEY;
    
    if (!url || !key) {
      throw new Error('SUPABASE_URL and SUPABASE_SERVICE_KEY must be set');
    }
    
    supabaseAdmin = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return supabaseAdmin;
}

export function getSupabaseAnon(): SupabaseClient {
  if (!supabaseAnon) {
    const url = process.env.SUPABASE_URL;
    const key = process.env.SUPABASE_ANON_KEY;
    
    if (!url || !key) {
      throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be set');
    }
    
    supabaseAnon = createClient(url, key, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });
  }
  return supabaseAnon;
}

// Database types based on the Supabase schema
export interface Message {
  id: string;
  session_id?: string;
  turn?: number;
  phase?: number;
  message_type: string;
  sender_name?: string;
  sender_category?: string;
  content: string;
  raw_botpress_message?: any;
  created_at?: string;
  // Extended fields for George messages
  vector?: string;
  category?: string;
  sender?: string;
  sender_role?: string;
  recipient?: string;
  recipient_role?: string;
  subject?: string;
  raw_message?: string;
  read?: boolean;
}

export interface Scenario {
  id: string;
  title: string;
  category: string;
  description: string;
  initial_situation: string;
  difficulty?: string;
  estimated_duration_minutes?: number;
  total_turns?: number;
  phases_per_turn?: number;
  is_active?: boolean;
}

export interface GameSession {
  id: string;
  scenario_id?: string;
  user_id: string;
  session_name?: string;
  status?: string;
  started_at?: string;
  completed_at?: string;
  final_score?: number;
}

export interface GameState {
  id: string;
  session_id?: string;
  current_turn: number;
  current_phase: number;
  political_capital: number;
  approval_rating: number;
  media_sentiment?: string;
  international_relations?: any;
  white_house_audience_used?: boolean;
}
