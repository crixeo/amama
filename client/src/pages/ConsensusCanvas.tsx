import { useState, useRef } from 'react';
import { useLocation } from 'wouter';
import { NpcNavigator } from '@/components/NpcNavigator';
import { useAirtableData, type NPC } from '@/hooks/useAirtableData';
import { sendMessageToChatbot } from '@/lib/chatbot';

interface RecommendationCard {
  id: string;
  npcId: string;
  npcName: string;
  npcRole: string;
  npcPhotoUrl: string;
  npcSealUrl?: string;
  recommendation: string;
  position: { x: number; y: number };
  zone: 'chaotic' | 'complex' | 'complicated' | 'clear' | 'decision' | null;
  zIndex: number;
}

type CynefinZone = 'chaotic' | 'complex' | 'complicated' | 'clear';

export function ConsensusCanvas() {
  const [, setLocation] = useLocation();
  const [cards, setCards] = useState<RecommendationCard[]>([]);
  const [selectedNpcs, setSelectedNpcs] = useState<Set<string>>(new Set());
  const [draggingCard, setDraggingCard] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [maxZIndex, setMaxZIndex] = useState(1);
  const [decisionCards, setDecisionCards] = useState<RecommendationCard[]>([]);
  const canvasRef = useRef<HTMLDivElement>(null);
  const { npc } = useAirtableData();

  // Zone definitions with positions (percentage-based for responsive layout)
  // Mobile uses tighter spacing, desktop uses wider spacing
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const zones: Record<CynefinZone, { x: number; y: number; color: string; label: string }> = isMobile ? {
    chaotic: { x: 70, y: 25, color: 'red', label: 'CHAOTIC' },
    complex: { x: 30, y: 25, color: 'amber', label: 'COMPLEX' },
    complicated: { x: 30, y: 55, color: 'blue', label: 'COMPLICATED' },
    clear: { x: 70, y: 55, color: 'slate', label: 'CLEAR' },
  } : {
    chaotic: { x: 70, y: 20, color: 'red', label: 'CHAOTIC' },
    complex: { x: 30, y: 20, color: 'amber', label: 'COMPLEX' },
    complicated: { x: 30, y: 60, color: 'blue', label: 'COMPLICATED' },
    clear: { x: 70, y: 60, color: 'slate', label: 'CLEAR' },
  };

  const handleNpcSelect = (npc: NPC) => {
    if (selectedNpcs.has(npc.id)) {
      // Remove card
      setCards(cards.filter(c => c.npcId !== npc.id));
      setSelectedNpcs(prev => {
        const next = new Set(prev);
        next.delete(npc.id);
        return next;
      });
    } else {
      // Add card - place in center initially
      const newCard: RecommendationCard = {
        id: `card-${npc.id}-${Date.now()}`,
        npcId: npc.id,
        npcName: npc.name,
        npcRole: npc.role || '',
        npcPhotoUrl: npc.photo_url,
        npcSealUrl: npc.seal_url,
        recommendation: npc.bio || 'Recommendation from ' + npc.name,
        position: { x: 45, y: 45 }, // Center in percentage
        zone: null,
        zIndex: maxZIndex + 1,
      };
      setCards([...cards, newCard]);
      setSelectedNpcs(prev => new Set(prev).add(npc.id));
      setMaxZIndex(maxZIndex + 1);
    }
  };

  const handleMouseDown = (e: React.MouseEvent, cardId: string) => {
    const card = cards.find(c => c.id === cardId);
    if (!card) return;

    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setDraggingCard(cardId);

    // Bring card to front
    const newMaxZ = maxZIndex + 1;
    setMaxZIndex(newMaxZ);
    setCards(cards.map(c => c.id === cardId ? { ...c, zIndex: newMaxZ } : c));
  };

  const handleTouchStart = (e: React.TouchEvent, cardId: string) => {
    const card = cards.find(c => c.id === cardId);
    if (!card) return;

    const touch = e.touches[0];
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: touch.clientX - rect.left,
      y: touch.clientY - rect.top,
    });
    setDraggingCard(cardId);

    // Bring card to front
    const newMaxZ = maxZIndex + 1;
    setMaxZIndex(newMaxZ);
    setCards(cards.map(c => c.id === cardId ? { ...c, zIndex: newMaxZ } : c));
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!draggingCard || !canvasRef.current) return;

    const canvasRect = canvasRef.current.getBoundingClientRect();
    const newX = ((e.clientX - canvasRect.left - dragOffset.x) / canvasRect.width) * 100;
    const newY = ((e.clientY - canvasRect.top - dragOffset.y) / canvasRect.height) * 100;

    updateCardPosition(newX, newY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!draggingCard || !canvasRef.current) return;

    const touch = e.touches[0];
    const canvasRect = canvasRef.current.getBoundingClientRect();
    const newX = ((touch.clientX - canvasRect.left - dragOffset.x) / canvasRect.width) * 100;
    const newY = ((touch.clientY - canvasRect.top - dragOffset.y) / canvasRect.height) * 100;

    updateCardPosition(newX, newY);
  };

  const updateCardPosition = (newX: number, newY: number) => {
    // Determine which zone the card is in
    let newZone: CynefinZone | null = null;
    const zoneRadius = isMobile ? 18 : 20; // Smaller radius on mobile
    
    for (const [zoneName, zoneData] of Object.entries(zones)) {
      const distance = Math.sqrt(
        Math.pow(newX - zoneData.x, 2) + Math.pow(newY - zoneData.y, 2)
      );
      if (distance < zoneRadius) {
        newZone = zoneName as CynefinZone;
        break;
      }
    }

    setCards(cards.map(card =>
      card.id === draggingCard
        ? { ...card, position: { x: newX, y: newY }, zone: newZone }
        : card
    ));
  };

  const handleMouseUp = () => {
    setDraggingCard(null);
  };

  const handleTouchEnd = () => {
    setDraggingCard(null);
  };

  const handleAddToDecision = (card: RecommendationCard) => {
    if (!decisionCards.find(c => c.id === card.id)) {
      setDecisionCards([...decisionCards, card]);
    }
  };

  const handleRemoveFromDecision = (cardId: string) => {
    setDecisionCards(decisionCards.filter(c => c.id !== cardId));
  };

  const handleSubmitDecision = async () => {
    const arrangement = decisionCards
      .map((card, index) => `${index + 1}. ${card.npcName}: ${card.recommendation}`)
      .join('\n');

    const decisionMessage = `[DECISION SUBMITTED]\n\nMy decision based on advisor recommendations:\n\n${arrangement}\n\n[ROUTE]\nVector: 4\nCategory: cat_command_ops\nSender: 999 (POTUS - President of the United States)\nRecipient: 1 (GEORGE - Game Engine)\n[/ROUTE]`;

    await sendMessageToChatbot(decisionMessage);
    setLocation('/command-center');
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      {/* Animated wave background */}
      <div className="bg-animated-waves fixed inset-0 z-0" />

      {/* Top bar */}
      <div className="relative z-10 border-b border-cyan-500/30 bg-black/80 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setLocation('/command-center')}
                className="text-cyan-400 hover:text-cyan-300 transition-colors"
              >
                ← BACK TO COMMAND CENTER
              </button>
              <div className="h-6 w-px bg-cyan-500/30" />
              <h1 className="text-xl font-bold text-cyan-400 tracking-wider">
                CRISIS CONSTELLATION
              </h1>
            </div>
            <div className="text-xs text-white/60 tracking-widest">
              CYNEFIN FRAMEWORK - DECISION ANALYSIS
            </div>
          </div>
        </div>
      </div>

      {/* Main layout: sidebar + canvas */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left sidebar - NPC Navigator */}
        <div className="w-80 border-r border-white/10 overflow-y-auto bg-black/40 backdrop-blur-sm relative z-10">
          <NpcNavigator
            scenarioId="iran_hostage"
            onNpcSelect={handleNpcSelect}
          />
        </div>

        {/* Right canvas area */}
        <div className="flex-1 flex flex-col relative">
          {/* Canvas workspace */}
          <div
            ref={canvasRef}
            className="flex-1 relative overflow-hidden"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            {/* Center presidential seal with enhanced effects */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 z-0">
              {/* Outer rotating ring 1 */}
              <div className="absolute inset-0 rounded-full border-2 border-cyan-400/20 animate-spin" style={{ animationDuration: '20s' }} />
              
              {/* Outer rotating ring 2 (reverse) */}
              <div className="absolute inset-2 rounded-full border-2 border-purple-400/20 animate-spin" style={{ animationDuration: '15s', animationDirection: 'reverse' }} />
              
              {/* Pulsing glow layers */}
              <div className="absolute inset-4 rounded-full bg-cyan-500/10 blur-xl animate-pulse" style={{ animationDuration: '3s' }} />
              <div className="absolute inset-6 rounded-full bg-purple-500/10 blur-lg animate-pulse" style={{ animationDuration: '2s', animationDelay: '0.5s' }} />
              
              {/* Center seal */}
              <div className="absolute inset-8 rounded-full bg-gradient-to-br from-cyan-500/30 to-purple-500/30 border-2 border-cyan-400/60 flex items-center justify-center shadow-lg shadow-cyan-500/30">
                <div className="text-cyan-400 text-xs font-bold tracking-widest text-center leading-tight">
                  POTUS<br/>DECISION<br/>CENTER
                </div>
              </div>
              
              {/* Orbiting particles */}
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-1.5 h-1.5 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50"
                  style={{
                    left: '50%',
                    top: '50%',
                    transform: `rotate(${i * 60}deg) translateY(-70px)`,
                    animation: `spin 12s linear infinite`,
                    animationDelay: `${i * -2}s`,
                  }}
                />
              ))}
            </div>

            {/* Orbital paths */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
              <defs>
                <radialGradient id="orbit-gradient">
                  <stop offset="0%" stopColor="rgba(0, 217, 255, 0.1)" />
                  <stop offset="100%" stopColor="rgba(0, 217, 255, 0)" />
                </radialGradient>
              </defs>
              {/* Orbital circles */}
              <circle cx="50%" cy="50%" r="25%" fill="none" stroke="rgba(0, 217, 255, 0.1)" strokeWidth="1" strokeDasharray="4 4" />
              <circle cx="50%" cy="50%" r="35%" fill="none" stroke="rgba(0, 217, 255, 0.05)" strokeWidth="1" strokeDasharray="4 4" />
            </svg>

            {/* Zone indicators with enhanced effects */}
            {Object.entries(zones).map(([zoneName, zoneData]) => (
              <div
                key={zoneName}
                className="absolute z-0 pointer-events-none"
                style={{
                  left: `${zoneData.x}%`,
                  top: `${zoneData.y}%`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                {/* Multi-layer zone glow effect */}
                <div className={`w-80 h-80 rounded-full blur-3xl opacity-15 ${
                  zoneName === 'chaotic' ? 'bg-red-500 animate-pulse' :
                  zoneName === 'complex' ? 'bg-amber-500' :
                  zoneName === 'complicated' ? 'bg-blue-500' :
                  'bg-slate-400'
                }`} />
                <div className={`absolute inset-0 w-64 h-64 m-auto rounded-full blur-2xl opacity-25 ${
                  zoneName === 'chaotic' ? 'bg-red-600 animate-pulse' :
                  zoneName === 'complex' ? 'bg-amber-600' :
                  zoneName === 'complicated' ? 'bg-blue-600' :
                  'bg-slate-500'
                }`} style={{ animationDuration: '3s' }} />
                
                {/* Zone-specific particle effects */}
                {zoneName === 'chaotic' && (
                  <div className="absolute inset-0">
                    {[...Array(8)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute w-1 h-1 bg-red-400 rounded-full animate-ping"
                        style={{
                          left: `${50 + Math.cos(i * Math.PI / 4) * 40}%`,
                          top: `${50 + Math.sin(i * Math.PI / 4) * 40}%`,
                          animationDelay: `${i * 0.2}s`,
                          animationDuration: '2s',
                        }}
                      />
                    ))}
                  </div>
                )}
                
                {zoneName === 'complex' && (
                  <div className="absolute inset-0">
                    <div className="w-full h-full rounded-full border-2 border-amber-500/20 animate-spin" style={{ animationDuration: '15s' }} />
                    <div className="absolute inset-4 w-auto h-auto rounded-full border-2 border-amber-500/30 animate-spin" style={{ animationDuration: '10s', animationDirection: 'reverse' }} />
                  </div>
                )}
                
                {zoneName === 'complicated' && (
                  <div className="absolute inset-0">
                    <svg className="w-full h-full opacity-20">
                      <defs>
                        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgb(59, 130, 246)" strokeWidth="0.5"/>
                        </pattern>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#grid)" />
                    </svg>
                  </div>
                )}
                
                {zoneName === 'clear' && (
                  <div className="absolute inset-0">
                    {[...Array(4)].map((_, i) => (
                      <div
                        key={i}
                        className="absolute inset-0 border-2 border-slate-400/10 rounded-full"
                        style={{
                          animation: `ping 3s cubic-bezier(0, 0, 0.2, 1) infinite`,
                          animationDelay: `${i * 0.75}s`,
                        }}
                      />
                    ))}
                  </div>
                )}
                
                {/* Zone label with enhanced styling */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center">
                  <div className={`text-sm font-bold tracking-widest mb-1 drop-shadow-lg ${
                    zoneName === 'chaotic' ? 'text-red-400' :
                    zoneName === 'complex' ? 'text-amber-400' :
                    zoneName === 'complicated' ? 'text-blue-400' :
                    'text-slate-300'
                  }`}>
                    {zoneData.label}
                  </div>
                  <div className="text-[10px] text-white/50 tracking-wider">DROP ZONE</div>
                  
                  {/* Pulsing indicator */}
                  <div className={`w-2 h-2 mx-auto mt-2 rounded-full ${
                    zoneName === 'chaotic' ? 'bg-red-400 animate-pulse' :
                    zoneName === 'complex' ? 'bg-amber-400 animate-pulse' :
                    zoneName === 'complicated' ? 'bg-blue-400 animate-pulse' :
                    'bg-slate-400 animate-pulse'
                  }`} style={{ animationDuration: '2s' }} />
                </div>
              </div>
            ))}

            {/* Recommendation cards */}
            {cards.map(card => (
              <div
                key={card.id}
                className={`absolute w-72 bg-gradient-to-br from-black/95 to-cyan-950/20 border-2 rounded-lg p-4 shadow-2xl backdrop-blur-sm transition-all duration-500 cursor-grab ${
                  draggingCard === card.id 
                    ? 'cursor-grabbing shadow-cyan-500/70 border-cyan-400 scale-105 rotate-1 z-50' 
                    : 'border-cyan-500/50 hover:border-cyan-400/80 hover:shadow-cyan-500/40'
                } ${
                  card.zone === 'chaotic' ? 'border-red-500/80 shadow-red-500/50 shadow-2xl animate-pulse' :
                  card.zone === 'complex' ? 'border-amber-500/80 shadow-amber-500/50 shadow-2xl' :
                  card.zone === 'complicated' ? 'border-blue-500/80 shadow-blue-500/50 shadow-2xl' :
                  card.zone === 'clear' ? 'border-slate-400/80 shadow-slate-400/50 shadow-2xl' :
                  ''
                }`}
                style={{
                  left: `${card.position.x}%`,
                  top: `${card.position.y}%`,
                  transform: 'translate(-50%, -50%)',
                  zIndex: card.zIndex,
                }}
                onMouseDown={(e) => handleMouseDown(e, card.id)}
                onTouchStart={(e) => handleTouchStart(e, card.id)}
              >
                {/* Card header with seal, photo, and NPC info */}
                <div className="flex items-start gap-3 mb-3 pb-3 border-b border-cyan-500/30">
                  {/* Seal/Badge */}
                  {card.npcSealUrl && (
                    <div className="flex-shrink-0">
                      <img
                        src={card.npcSealUrl}
                        alt={`${card.npcName} seal`}
                        className="w-10 h-10 object-contain opacity-90"
                      />
                    </div>
                  )}
                  
                  {/* Photo */}
                  <div className="flex-shrink-0">
                    <img
                      src={card.npcPhotoUrl}
                      alt={card.npcName}
                      className="w-14 h-16 rounded border-2 border-cyan-500/50 object-cover"
                    />
                  </div>
                  
                  {/* Name and role */}
                  <div className="flex-1 min-w-0">
                    <div className="text-cyan-400 font-bold text-xs mb-1">{card.npcName}</div>
                    <div className="text-white/60 text-[10px] leading-tight">{card.npcRole}</div>
                  </div>
                </div>

                {/* Recommendation text */}
                <div className="text-white/90 text-xs leading-relaxed mb-3 max-h-24 overflow-y-auto">
                  {card.recommendation}
                </div>

                {/* Add to decision button */}
                <button
                  onClick={() => handleAddToDecision(card)}
                  className="w-full bg-purple-600/80 hover:bg-purple-500 text-white text-xs font-bold py-2 px-3 rounded transition-all"
                >
                  ADD TO FINAL DECISION
                </button>

                {/* Zone indicator badge */}
                {card.zone && card.zone !== 'decision' && (
                  <div className="absolute top-2 right-2 text-[9px] font-bold tracking-wider px-2 py-1 rounded bg-black/60 border border-current">
                    {zones[card.zone].label}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Bottom decision panel */}
          <div className="border-t border-cyan-500/30 bg-black/90 backdrop-blur-sm p-4 relative z-10">
            <div className="flex items-start gap-4">
              {/* Decision cards */}
              <div className="flex-1">
                <div className="text-cyan-400 text-xs font-bold tracking-wider mb-2 flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                  EXECUTIVE ORDER - FINAL DECISION
                </div>
                <div className="flex flex-wrap gap-2 min-h-[60px]">
                  {decisionCards.length === 0 ? (
                    <div className="text-white/40 text-xs italic">
                      Drag recommendations here or click "ADD TO FINAL DECISION" to build your presidential decision...
                    </div>
                  ) : (
                    decisionCards.map((card, idx) => (
                      <div
                        key={card.id}
                        className="bg-purple-900/40 border border-purple-500/50 rounded px-3 py-2 text-xs flex items-center gap-2"
                      >
                        <span className="text-purple-400 font-bold">{idx + 1}.</span>
                        <span className="text-white">{card.npcName}</span>
                        <button
                          onClick={() => handleRemoveFromDecision(card.id)}
                          className="text-red-400 hover:text-red-300 ml-1"
                        >
                          ✕
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Submit button */}
              <button
                onClick={handleSubmitDecision}
                disabled={decisionCards.length === 0}
                className="bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 shadow-lg shadow-purple-500/30 hover:shadow-purple-500/50 text-sm whitespace-nowrap"
              >
                SUBMIT TO GEORGE
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
