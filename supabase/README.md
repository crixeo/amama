# Supabase Database Setup

This directory contains the database schema for CRIX 22 simulation platform.

## Setup Instructions

### 1. Run the Migration

1. Go to your Supabase dashboard: https://app.supabase.com
2. Select your project: `jmsncfrqwxmogndfvpqs`
3. Click **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy the entire contents of `migrations/001_initial_schema.sql`
6. Paste into the SQL editor
7. Click **Run** (or press Cmd/Ctrl + Enter)

### 2. Verify Tables Created

After running the migration, you should see these tables in **Table Editor**:

- `scenarios` - Predefined simulation scenarios
- `game_sessions` - Individual simulation runs
- `game_state` - Turn/phase tracking and metrics
- `messages` - GEORGE's responses from Botpress
- `decisions` - User decisions and consensus canvas
- `npc_interactions` - Track NPC contact history

### 3. Check Sample Data

The migration includes 3 sample scenarios:
- Iran Hostage Crisis 1979 (Geopolitical)
- New Coke Crisis 1985 (Brand History)
- Cuban Missile Crisis 1962 (Geopolitical)

Go to **Table Editor** → `scenarios` to see them.

## Database Schema Overview

### Scenarios
Predefined simulation scenarios with category, difficulty, and initial situation text.

### Game Sessions
Each time a user starts a simulation, a new session is created. Tracks status (active/paused/completed) and final score.

### Game State
One per session. Tracks:
- Current turn/phase
- Political capital (0-100)
- Approval rating (0-100)
- Media sentiment
- White House Audience usage

### Messages
All messages from GEORGE (routed from Botpress) are stored here with:
- Message type (command_link, private_message, press_briefing, etc.)
- Sender info (NPC name and category)
- Turn/phase timestamp

### Decisions
User decisions and consensus canvas data:
- Decision text
- Spatial arrangement of recommendation cards (JSONB)
- GEORGE's response
- Impact on metrics

### NPC Interactions
Tracks which NPCs have been contacted each turn to prevent spam.

## Row Level Security (RLS)

All tables have RLS enabled:
- **Scenarios**: Public read access
- **All other tables**: Users can only access their own data

This ensures data isolation between users while allowing shared scenario library.

## Next Steps

After running the migration:
1. Test the schema by querying scenarios in the Supabase dashboard
2. Use the tRPC procedures (to be created) to interact with the database
3. Add more scenarios via SQL Editor or admin interface
