import { useEffect, useState } from 'react';
import { trpc } from '@/lib/trpc';

export interface NPC {
  id: string;
  npc_id?: string;
  name: string;
  short_name?: string;
  photo_url: string;
  role?: string;
  bio?: string;
  seal_url?: string;
  show_on_homepage?: boolean;
  category_label?: string;
  scenario?: string[];
  sort_order?: number;
}

export interface CATEGORY {
  id: string;
  category_id: string;
  category_label: string;
  icon_url?: string;
  sort_order?: number;
  group_message_name?: string;
  group_message_event?: string;
}

export interface Scenario {
  id: string;
  scenario_id: string;
  label: string;
  simulation_id?: string;
  player?: string; // President photo URL
  player_title?: string; // President title/name
}

export interface BUTTON {
  id: string;
  button_id: string;
  button_text: string;
  trigger: string;
  category_label?: string;
  interface?: string;
  message_sent_to_bot: string;
  active: boolean;
  bot_recipient?: string;
  scenario?: string[];
}

export interface AirtableData {
  npc: NPC[];
  category: CATEGORY[];
  scenario: Scenario[];
  button: BUTTON[];
  loading: boolean;
  error: Error | null;
}

/**
 * Hook to fetch Airtable configuration data
 * Auto-refreshes every 30 seconds
 */
export function useAirtableData(): AirtableData {
  const [data, setData] = useState<AirtableData>({
    npc: [],
    category: [],
    scenario: [],
    button: [],
    loading: true,
    error: null,
  });

  const { data: configData, isLoading, error } = trpc.airtable.getConfig.useQuery(undefined, {
    refetchInterval: 30000, // Refresh every 30 seconds
    refetchOnWindowFocus: true,
  });

  console.log('[useAirtableData] Query state:', { 
    hasData: !!configData, 
    isLoading, 
    hasError: !!error,
    errorMessage: error?.message 
  });

  useEffect(() => {
    if (configData) {
      console.log('[useAirtableData] configData keys:', Object.keys(configData));
      console.log('[useAirtableData] category count:', configData.category?.length);
      setData({
        npc: configData.npc || [],
        category: configData.category || [],
        scenario: configData.scenario || [],
        button: configData.button || [],
        loading: false,
        error: null,
      });
    } else if (error) {
      setData(prev => ({
        ...prev,
        loading: false,
        error: new Error(error.message),
      }));
    } else if (isLoading) {
      setData(prev => ({
        ...prev,
        loading: true,
      }));
    }
  }, [configData, isLoading, error]);

  return data;
}

/**
 * Helper function to get NPCs for a specific scenario
 * Since NPCs don't directly link to scenarioList, we need to:
 * 1. Get the scenario's categoryList
 * 2. Filter NPCs by those categoryList
 * This is handled by getAvailableCategories + getNpcsByCategory
 * For now, just return all NPCs (filtering happens at category level)
 */
export function getNpcsForScenario(npc: NPC[], scenarioId: string): NPC[] {
  // NPCs don't have direct scenario links, so return all
  // Filtering happens when selecting a category
  return npc.sort((a, b) => (a.sort_order || 999) - (b.sort_order || 999));
}

/**
 * Helper function to get NPCs by category (using category label)
 */
export function getNpcsByCategory(npc: NPC[], categoryLabel: string): NPC[] {
  return npc.filter(npc => 
    npc.category_label === categoryLabel
  ).sort((a, b) => (a.sort_order || 999) - (b.sort_order || 999));
}

/**
 * Helper function to get buttonList for a specific scenario
 */
export function getButtonsForScenario(button: BUTTON[], scenarioId: string): BUTTON[] {
  return button.filter(button => 
    button.scenario && button.scenario.includes(scenarioId)
  );
}

/**
 * Helper function to get categoryList that have NPCs for a scenario
 * Uses Airtable record IDs for matching
 */
export function getAvailableCategories(
  category: CATEGORY[], 
  npc: NPC[], 
  scenarioId: string
): CATEGORY[] {
  const scenarioNpcs = getNpcsForScenario(npc, scenarioId);
  const availableCategoryLabels = new Set(
    scenarioNpcs.map(n => n.category_label).filter(Boolean)
  );
  
  // Match by category label (since NPCs now store labels, not record IDs)
  return category.filter(cat => availableCategoryLabels.has(cat.category_label));
}
