-- CRIX 22 Simulation Platform Database Schema
-- Run this in Supabase SQL Editor: https://app.supabase.com/project/_/sql

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Scenarios table: Predefined simulation scenarios
CREATE TABLE scenarios (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN (
    'geopolitical',
    'business',
    'brand_history',
    'intelligence',
    'historical',
    'creative'
  )),
  description TEXT NOT NULL,
  initial_situation TEXT NOT NULL, -- The crisis/situation text shown at start
  difficulty TEXT CHECK (difficulty IN ('beginner', 'intermediate', 'advanced', 'expert')),
  estimated_duration_minutes INTEGER,
  total_turns INTEGER DEFAULT 8,
  phases_per_turn INTEGER DEFAULT 9,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  is_active BOOLEAN DEFAULT true
);

-- Game sessions: Individual simulation runs
CREATE TABLE game_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  scenario_id UUID REFERENCES scenarios(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL, -- From Manus OAuth
  session_name TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'paused', 'completed', 'abandoned')),
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  final_score INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Game state: Turn/phase tracking and metrics
CREATE TABLE game_state (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES game_sessions(id) ON DELETE CASCADE,
  current_turn INTEGER DEFAULT 1,
  current_phase INTEGER DEFAULT 1,
  political_capital INTEGER DEFAULT 50, -- 0-100 scale
  approval_rating INTEGER DEFAULT 50, -- 0-100 scale
  media_sentiment TEXT DEFAULT 'neutral' CHECK (media_sentiment IN ('hostile', 'skeptical', 'neutral', 'favorable', 'supportive')),
  international_relations JSONB DEFAULT '{}', -- { "country": "status", ... }
  white_house_audience_used BOOLEAN DEFAULT false, -- One per turn
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id) -- One state per session
);

-- Messages: GEORGE's responses from Botpress
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES game_sessions(id) ON DELETE CASCADE,
  turn INTEGER NOT NULL,
  phase INTEGER NOT NULL,
  message_type TEXT NOT NULL CHECK (message_type IN (
    'command_link',      -- Official situation updates
    'private_message',   -- From inner circle advisors
    'press_briefing',    -- Public statements
    'news_feed',         -- Media reports
    'intelligence',      -- Classified intel
    'white_house_audience' -- Cultural icons/scholars
  )),
  sender_name TEXT, -- NPC name (e.g., "Henry Kissinger", "CNN", "CIA Director")
  sender_category TEXT, -- inner_circle, outer_circle, wildcard, press, intelligence
  content TEXT NOT NULL,
  raw_botpress_message JSONB, -- Full Botpress response for debugging
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Decisions: User decisions and consensus canvas data
CREATE TABLE decisions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES game_sessions(id) ON DELETE CASCADE,
  turn INTEGER NOT NULL,
  phase INTEGER NOT NULL,
  decision_type TEXT CHECK (decision_type IN ('action', 'statement', 'policy', 'consensus')),
  decision_text TEXT NOT NULL,
  consensus_canvas_data JSONB, -- Spatial arrangement of recommendation cards
  advisor_recommendations JSONB, -- Array of {advisor, recommendation, position}
  submitted_at TIMESTAMPTZ DEFAULT NOW(),
  george_response TEXT, -- GEORGE's reaction to the decision
  impact JSONB -- { political_capital: +5, approval_rating: -3, ... }
);

-- NPC interactions: Track which NPCs have been contacted
CREATE TABLE npc_interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  session_id UUID REFERENCES game_sessions(id) ON DELETE CASCADE,
  turn INTEGER NOT NULL,
  npc_name TEXT NOT NULL,
  npc_category TEXT NOT NULL,
  interaction_count INTEGER DEFAULT 1,
  last_interaction_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(session_id, turn, npc_name)
);

-- Indexes for performance
CREATE INDEX idx_game_sessions_user ON game_sessions(user_id);
CREATE INDEX idx_game_sessions_scenario ON game_sessions(scenario_id);
CREATE INDEX idx_messages_session ON messages(session_id);
CREATE INDEX idx_messages_turn_phase ON messages(session_id, turn, phase);
CREATE INDEX idx_decisions_session ON decisions(session_id);
CREATE INDEX idx_npc_interactions_session ON npc_interactions(session_id);

-- Row Level Security (RLS) policies
ALTER TABLE scenarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE game_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE decisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE npc_interactions ENABLE ROW LEVEL SECURITY;

-- Scenarios are public (read-only for all users)
CREATE POLICY "Scenarios are viewable by everyone"
  ON scenarios FOR SELECT
  USING (is_active = true);

-- Users can only access their own game sessions
CREATE POLICY "Users can view own sessions"
  ON game_sessions FOR SELECT
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can create own sessions"
  ON game_sessions FOR INSERT
  WITH CHECK (auth.uid()::text = user_id);

CREATE POLICY "Users can update own sessions"
  ON game_sessions FOR UPDATE
  USING (auth.uid()::text = user_id);

-- Game state policies (tied to session ownership)
CREATE POLICY "Users can view own game state"
  ON game_state FOR SELECT
  USING (session_id IN (SELECT id FROM game_sessions WHERE user_id = auth.uid()::text));

CREATE POLICY "Users can manage own game state"
  ON game_state FOR ALL
  USING (session_id IN (SELECT id FROM game_sessions WHERE user_id = auth.uid()::text));

-- Messages policies
CREATE POLICY "Users can view own messages"
  ON messages FOR SELECT
  USING (session_id IN (SELECT id FROM game_sessions WHERE user_id = auth.uid()::text));

CREATE POLICY "Users can create messages"
  ON messages FOR INSERT
  WITH CHECK (session_id IN (SELECT id FROM game_sessions WHERE user_id = auth.uid()::text));

-- Decisions policies
CREATE POLICY "Users can view own decisions"
  ON decisions FOR SELECT
  USING (session_id IN (SELECT id FROM game_sessions WHERE user_id = auth.uid()::text));

CREATE POLICY "Users can create own decisions"
  ON decisions FOR INSERT
  WITH CHECK (session_id IN (SELECT id FROM game_sessions WHERE user_id = auth.uid()::text));

-- NPC interactions policies
CREATE POLICY "Users can view own NPC interactions"
  ON npc_interactions FOR SELECT
  USING (session_id IN (SELECT id FROM game_sessions WHERE user_id = auth.uid()::text));

CREATE POLICY "Users can manage own NPC interactions"
  ON npc_interactions FOR ALL
  USING (session_id IN (SELECT id FROM game_sessions WHERE user_id = auth.uid()::text));

-- Insert sample scenarios
INSERT INTO scenarios (title, category, description, initial_situation, difficulty, estimated_duration_minutes) VALUES
('Iran Hostage Crisis 1979', 'geopolitical', 'Navigate the diplomatic crisis following the seizure of the American Embassy in Tehran', 'AMERICAN EMBASSY SEIZED IN TEHRAN\n\nAt 10:30 AM local time, militant students stormed the U.S. Embassy compound in Tehran, taking 52 American diplomats and citizens hostage. The revolutionaries demand the return of the Shah for trial. You have limited options and the world is watching.', 'advanced', 90),
('New Coke Crisis 1985', 'brand_history', 'Manage Coca-Cola''s response to the New Coke backlash', 'CONSUMER REVOLT: NEW COKE FORMULA REJECTED\n\nThree months after launching New Coke, sales are plummeting and customer complaints are flooding in. Pepsi is gaining market share. Your marketing team is divided. Do you admit the mistake or double down on the new formula?', 'intermediate', 60),
('Cuban Missile Crisis 1962', 'geopolitical', 'Prevent nuclear war during the 13-day standoff with the Soviet Union', 'SOVIET MISSILES DETECTED IN CUBA\n\nU-2 reconnaissance photos confirm nuclear missile installations 90 miles from Florida. The Joint Chiefs recommend immediate air strikes. The Soviets have made no public statement. You have hours to decide.', 'expert', 120);
