import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSupabaseAdmin } from './_lib/supabase';

export const config = {
  runtime: 'nodejs',
};

// Parse George message format
function parseGeorgeMessage(rawMessage: string) {
  // Default values
  const result = {
    vector: 'PRIVATE MESSAGE',
    category: null as string | null,
    sender: 'Unknown',
    senderRole: null as string | null,
    recipient: 'POTUS',
    recipientRole: 'President of the United States',
    subject: null as string | null,
    content: rawMessage,
  };

  // Try to parse structured message format
  const vectorMatch = rawMessage.match(/MESSAGE\s*(?:VECTOR|TYPE):\s*(.+?)(?:\n|$)/i);
  if (vectorMatch) {
    result.vector = vectorMatch[1].trim().toUpperCase();
  }

  const categoryMatch = rawMessage.match(/(?:MESSAGE\s*)?CATEGORY:\s*(.+?)(?:\n|$)/i);
  if (categoryMatch) {
    result.category = categoryMatch[1].trim();
  }

  const senderMatch = rawMessage.match(/MESSAGE\s*SENDER:\s*(.+?)(?:\n|$)/i);
  if (senderMatch) {
    result.sender = senderMatch[1].trim();
  }

  const senderRoleMatch = rawMessage.match(/SENDER\s*(?:ROLE|TITLE):\s*(.+?)(?:\n|$)/i);
  if (senderRoleMatch) {
    result.senderRole = senderRoleMatch[1].trim();
  }

  const recipientMatch = rawMessage.match(/MESSAGE\s*RECIPIENT:\s*(.+?)(?:\n|$)/i);
  if (recipientMatch) {
    result.recipient = recipientMatch[1].trim();
  }

  const recipientRoleMatch = rawMessage.match(/RECIPIENT\s*(?:ROLE|TITLE):\s*(.+?)(?:\n|$)/i);
  if (recipientRoleMatch) {
    result.recipientRole = recipientRoleMatch[1].trim();
  }

  const subjectMatch = rawMessage.match(/(?:MESSAGE\s*)?SUBJECT:\s*(.+?)(?:\n|$)/i);
  if (subjectMatch) {
    result.subject = subjectMatch[1].trim();
  }

  // Extract message content (everything after MESSAGE: or MESSAGE TRANSMISSION:)
  const contentMatch = rawMessage.match(/(?:MESSAGE\s*TRANSMISSION|MESSAGE):\s*(.+?)(?:END\s*TRANSMISSION|$)/is);
  if (contentMatch) {
    result.content = contentMatch[1].trim();
  }

  return result;
}

// Convert vector type to Supabase message_type
function vectorToMessageType(vector: string): string {
  const vectorLower = vector.toLowerCase();
  if (vectorLower.includes('command') || vectorLower.includes('link')) {
    return 'command_link';
  }
  if (vectorLower.includes('private')) {
    return 'private_message';
  }
  if (vectorLower.includes('press')) {
    return 'press_briefing';
  }
  if (vectorLower.includes('news')) {
    return 'news_feed';
  }
  if (vectorLower.includes('intel') || vectorLower.includes('intelligence')) {
    return 'intelligence';
  }
  if (vectorLower.includes('uplink') || vectorLower.includes('group')) {
    return 'private_message';
  }
  return 'private_message';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Handle CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }
  
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const rawMessage = req.body?.message || req.body?.text || JSON.stringify(req.body);
    console.log('[George Webhook] Received message:', rawMessage.substring(0, 200));
    
    // Parse the message
    const parsed = parseGeorgeMessage(rawMessage);
    console.log('[George Webhook] Parsed:', parsed);
    
    // Store in Supabase
    const supabase = getSupabaseAdmin();
    
    const { error } = await supabase.from('messages').insert({
      message_type: vectorToMessageType(parsed.vector),
      sender_name: parsed.sender,
      sender_category: parsed.category || parsed.senderRole,
      content: parsed.content,
      raw_botpress_message: {
        vector: parsed.vector,
        category: parsed.category,
        sender: parsed.sender,
        senderRole: parsed.senderRole,
        recipient: parsed.recipient,
        recipientRole: parsed.recipientRole,
        subject: parsed.subject,
        rawMessage: rawMessage,
      },
    });
    
    if (error) {
      console.error('[George Webhook] Database error:', error);
      throw error;
    }
    
    console.log('[George Webhook] Message stored successfully');
    res.status(200).json({ success: true, parsed });
  } catch (error) {
    console.error('[George Webhook] Error:', error);
    res.status(500).json({ success: false, error: String(error) });
  }
}
