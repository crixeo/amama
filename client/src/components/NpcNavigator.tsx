import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { useAirtableData, getAvailableCategories, getNpcsByCategory, type NPC, type CATEGORY } from '@/hooks/useAirtableData';

interface NpcNavigatorProps {
  scenarioId?: string;
  onNpcSelect?: (npc: NPC) => void;
}

type Mode = 'OFF' | 'PRIVATE' | 'CONFERENCE';

export function NpcNavigator({ scenarioId, onNpcSelect }: NpcNavigatorProps) {
  const { npc: npcList, category: categoryList, scenario: scenarioList, loading } = useAirtableData();
  const [selectedCategory, setSelectedCategory] = useState<CATEGORY | null>(null);
  const [mode, setMode] = useState<Mode>(() => {
    const saved = sessionStorage.getItem('npc-mode');
    return (saved as Mode) || 'PRIVATE';
  });
  const [, navigate] = useLocation();

  // Save mode to sessionStorage whenever it changes
  useEffect(() => {
    sessionStorage.setItem('npc-mode', mode);
  }, [mode]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#0a1628] text-[#00d9ff]">
        <div className="text-center">
          <div className="text-2xl mb-2">LOADING...</div>
          <div className="text-sm">Establishing secure connection...</div>
        </div>
      </div>
    );
  }

  const availableCategories = getAvailableCategories(categoryList, npcList, scenarioId || '');
  
  console.log('[NpcNavigator] Data:', {
    loading,
    categoriesCount: categoryList.length,
    npcsCount: npcList.length,
    availableCategoriesCount: availableCategories.length,
    scenarioId,
    category: categoryList.map(c => ({ id: c.id, label: c.category_label })),
    availableCategories: availableCategories.map(c => ({ id: c.id, label: c.category_label })),
  });

  // Category selection view
  if (!selectedCategory) {
    return (
      <div className="h-screen max-h-screen overflow-y-scroll" style={{ scrollbarWidth: 'thin', scrollbarColor: '#00d9ff #1e293b' }}>
        <div className="py-4 md:py-6">
          {/* Mode Selector */}
          <div className="flex justify-center gap-2 mb-4 md:mb-6 px-3">
            {(['OFF', 'PRIVATE', 'CONFERENCE'] as Mode[]).map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  sessionStorage.setItem('npc-mode', m);
                }}
                className={`px-3 py-1.5 text-[10px] md:text-xs font-bold tracking-wider transition-all ${
                  mode === m
                    ? 'bg-[#00d9ff] text-black border-2 border-[#00d9ff] shadow-[0_0_15px_rgba(0,217,255,0.8)]'
                    : 'bg-black/40 text-[#00d9ff]/60 border-2 border-[#00d9ff]/30 hover:border-[#00d9ff]/60'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          
          <h2 className="text-center text-[#00d9ff] text-xs md:text-sm font-bold mb-4 md:mb-6 tracking-wider">
            SELECT CATEGORY
          </h2>
          
          <div className="flex flex-col items-center space-y-4 md:space-y-6 px-3 md:px-4">
            {availableCategories.map((category, index) => (
              <button
                key={category.id}
                onClick={() => {
                  console.log('[NpcNavigator] Category clicked:', category.category_label, 'Mode:', mode);
                  setSelectedCategory(category);
                }}
                className={`flex flex-col items-center group cursor-pointer transition-transform hover:scale-105 animate-float animation-delay-${index * 100}`}
              >
                {/* Circular badge icon */}
                <div className="w-28 h-28 md:w-40 md:h-40 rounded-full overflow-hidden mb-2 md:mb-3 border-2 border-[#00d9ff] shadow-[0_0_15px_rgba(0,217,255,0.6)] md:shadow-[0_0_20px_rgba(0,217,255,0.6)] group-hover:shadow-[0_0_25px_rgba(0,217,255,0.9)] md:group-hover:shadow-[0_0_30px_rgba(0,217,255,0.9)] transition-all animate-pulse">
                  {category.icon_url ? (
                    <img
                      src={category.icon_url}
                      alt={category.category_label}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#1a2f4a] flex items-center justify-center">
                      <span className="text-4xl text-[#00d9ff]/40">?</span>
                    </div>
                  )}
                </div>
                
                {/* Category label */}
                <div className="text-[#00d9ff] text-[10px] md:text-xs font-bold tracking-wider text-center uppercase">
                  {category.category_label}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // NPC list view
  const npcsInCategory = getNpcsByCategory(npcList, selectedCategory.category_label);

  return (
    <div className="h-full overflow-y-scroll" style={{ scrollbarWidth: 'auto', scrollbarColor: '#00d9ff #1e293b' }}>
        {/* Sticky header */}
        <div className="sticky top-0 z-10 bg-black/60 backdrop-blur-sm border-b border-[#00d9ff]/20">
          <div className="flex items-center px-3 md:px-4 py-2 md:py-3">
            <button
              onClick={() => setSelectedCategory(null)}
              className="text-[#00d9ff] hover:text-[#00d9ff]/80 transition-colors mr-4 md:mr-8 text-xs md:text-sm min-h-[44px] flex items-center"
            >
              ← BACK
            </button>
            
            <div className="flex-1">
              <div className="text-[#00d9ff] text-sm md:text-lg font-bold tracking-wider">
                {selectedCategory.category_label.toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        {/* Scrollable NPC list */}
        <div className="px-3 md:px-4 py-4 md:py-6">
          <div className="space-y-4 md:space-y-6 max-w-md mx-auto">
            {npcsInCategory.map((npc) => (
              <button
                key={npc.id}
                onClick={() => {
                  if (mode === 'OFF') {
                    // Do nothing for now
                    return;
                  } else if (mode === 'PRIVATE') {
                    // Navigate to private 1-on-1 chat
                    navigate(`/advisor/${npc.id}`);
                  } else if (mode === 'CONFERENCE') {
                    // Send formatted message to Botpress for conference
                    const message = `Vector: GROUP MESSAGE\nCategory: ${selectedCategory.category_label}\nSender: ${npc.name}\nSender Role: ${npc.role || 'Unknown'}\nRecipient: [to be determined by Botpress]\nRecipient Role: [to be determined by Botpress]\ngroupMessageRoom: ${selectedCategory.group_message_name || ''}\ngroupMessageEvent: ${selectedCategory.group_message_event || ''}`;
                    
                    console.log('[Conference Mode] Sending message to Botpress:', message);
                    
                    // TODO: Send message to Botpress API
                    // For now, just navigate to conference room
                    navigate('/conference-room');
                  }
                  onNpcSelect?.(npc);
                  // Emit custom event for Situation Room
                  window.dispatchEvent(new CustomEvent('advisor-select', { detail: { npc } }));
                }}
                className="w-full group cursor-pointer"
              >
                <div className="flex flex-col items-center">
                  {/* Framed portrait with premium effects */}
                  <div className="w-24 h-32 md:w-32 md:h-40 mb-2 relative">
                    {/* Outer glow */}
                    <div className="absolute inset-0 bg-gradient-to-b from-[#00d9ff]/20 to-[#00d9ff]/5 blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    {/* Targeting corners */}
                    <div className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#00d9ff] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#00d9ff] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#00d9ff] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    <div className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#00d9ff] opacity-0 group-hover:opacity-100 transition-opacity"></div>
                    
                    {/* Main frame */}
                    <div className="relative h-full border-2 border-[#1a2f4a] group-hover:border-[#00d9ff] shadow-[0_0_10px_rgba(0,217,255,0)] group-hover:shadow-[0_0_20px_rgba(0,217,255,0.6),inset_0_0_10px_rgba(0,217,255,0.2)] transition-all duration-300">
                      {npc.photo_url ? (
                        <img
                          src={npc.photo_url}
                          alt={npc.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-[#1a2f4a] flex items-center justify-center">
                          <span className="text-4xl text-[#00d9ff]/40">?</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Name and role */}
                  <div className="text-center max-w-[180px]">
                    <div className="text-[#00d9ff] text-xs md:text-sm font-bold tracking-wide mb-1">
                      {npc.name}
                    </div>
                    <div className="text-white/80 text-[10px] md:text-xs">
                      {npc.role}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
    </div>
  );
}
