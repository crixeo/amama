import React, { useState, useEffect, useRef } from 'react';
import { GameLayout } from '@/components/GameLayout';
import { useAirtableData } from '@/hooks/useAirtableData';
import { trpc } from '@/lib/trpc';
import { ArrowRight } from 'lucide-react';

// Typing effect component
const TypewriterText = ({ text, onComplete }: { text: string, onComplete?: () => void }) => {
  const [displayedText, setDisplayedText] = useState('');
  const indexRef = useRef(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (indexRef.current < text.length) {
        setDisplayedText((prev) => prev + text.charAt(indexRef.current));
        indexRef.current += 1;
      } else {
        clearInterval(interval);
        if (onComplete) onComplete();
      }
    }, 20); // Slightly faster typing for better flow

    return () => clearInterval(interval);
  }, [text, onComplete]);

  return (
    <span className="typing-cursor">
      {displayedText}
    </span>
  );
};

// Dual-Portrait Message Card Component
const MessageCard = ({ msg, senderNpc, recipientNpc }: { 
  msg: any, 
  senderNpc: any | null, 
  recipientNpc: any | null 
}) => {
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  return (
    <div 
      className="relative bg-gradient-to-br from-slate-950/80 via-black/60 to-slate-950/80 border-2 border-cyan-400/40 rounded-lg p-4 hover:border-cyan-400/70 transition-all duration-300 mb-4 break-inside-avoid"
      style={{
        boxShadow: `
          0 0 20px rgba(0, 217, 255, 0.2),
          inset 0 0 30px rgba(0, 217, 255, 0.05)
        `
      }}
    >
      {/* Dual-Portrait Header: Sender → Recipient */}
      <div className="flex items-center gap-2 mb-3 pb-3 border-b border-cyan-400/30">
        {/* Sender */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="relative w-10 h-10 rounded-full border-2 border-cyan-400/60 p-0.5 flex-shrink-0"
            style={{
              boxShadow: '0 0 15px rgba(0, 217, 255, 0.4)'
            }}
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-slate-900">
              <img 
                src={senderNpc?.photo_url || 'https://via.placeholder.com/150'} 
                alt={msg.sender}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-cyan-400 truncate">
              {msg.sender}
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              {msg.senderRole || senderNpc?.role || ''}
            </div>
          </div>
        </div>

        {/* Animated Arrow */}
        <div className="flex-shrink-0 px-2">
          <ArrowRight 
            className="w-5 h-5 text-cyan-400 animate-pulse" 
            style={{
              filter: 'drop-shadow(0 0 8px rgba(0, 217, 255, 0.6))'
            }}
          />
        </div>

        {/* Recipient */}
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div className="relative w-10 h-10 rounded-full border-2 border-cyan-400/60 p-0.5 flex-shrink-0"
            style={{
              boxShadow: '0 0 15px rgba(0, 217, 255, 0.4)'
            }}
          >
            <div className="w-full h-full rounded-full overflow-hidden bg-slate-900">
              <img 
                src={recipientNpc?.photo_url || 'https://via.placeholder.com/150'} 
                alt={msg.recipient}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-bold text-cyan-400 truncate">
              {msg.recipient}
            </div>
            <div className="text-[10px] text-slate-400 truncate">
              {msg.recipientRole || recipientNpc?.role || ''}
            </div>
          </div>
        </div>
      </div>
      
      {/* Message content */}
      <div className="text-sm text-slate-300 leading-relaxed font-mono min-h-[40px]">
        <TypewriterText 
          text={msg.content} 
          onComplete={() => setIsTypingComplete(true)} 
        />
      </div>
      
      {/* Timestamp or status indicator */}
      <div className="mt-3 pt-2 border-t border-cyan-400/20 flex items-center gap-2">
        {!isTypingComplete ? (
          <>
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse"></div>
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
              <div className="w-1.5 h-1.5 bg-red-500 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }}></div>
            </div>
            <span className="text-[10px] text-red-500 font-mono tracking-wider animate-status-pulse">ENCRYPTED...</span>
          </>
        ) : (
          <>
            <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
            <span className="text-[10px] text-green-500 font-mono tracking-wider animate-verified">VERIFIED</span>
          </>
        )}
      </div>
    </div>
  );
};

export default function ConferenceRoom() {
  const [message, setMessage] = useState('');
  const { npc: npcList, scenario: scenarioList } = useAirtableData();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Get President photo from SCENARIO table (first scenario for now)
  const presidentPhoto = scenarioList[0]?.player || '';
  const presidentTitle = scenarioList[0]?.player_title || 'President';

  // Poll for SECURE POTUS UPLINK messages from Conference Room
  const { data: conferenceMessages } = trpc.messages.getConferenceRoom.useQuery(
    { limit: 50 },
    { 
      refetchInterval: 3000, // Poll every 3 seconds
    }
  );

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conferenceMessages]);

  // Helper function to find NPC by name or check if it's the President
  const findNpcByName = (name: string) => {
    if (!name) return null;
    
    // Check if this is the President/POTUS
    const isPresident = name.toLowerCase().includes('potus') || 
                       name.toLowerCase().includes('president') ||
                       (presidentTitle && name.toLowerCase().includes(presidentTitle.toLowerCase()));
    
    if (isPresident) {
      // Return President data from SCENARIO table
      return {
        name: presidentTitle,
        photo_url: presidentPhoto,
        role: 'President of the United States'
      };
    }
    
    // Otherwise look up in NPC list
    return npcList.find(npc => 
      npc.name.toLowerCase().includes(name.toLowerCase()) ||
      name.toLowerCase().includes(npc.name.toLowerCase())
    );
  };

  const handleSend = () => {
    if (!message.trim()) return;
    setMessage('');
  };

  return (
    <GameLayout>
      <div className="h-full flex flex-col bg-black">
        {/* Header */}
        <div className="flex-shrink-0 border-b border-cyan-400/30 bg-gradient-to-r from-slate-950/90 to-black/90 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-cyan-400 tracking-wider" style={{
                textShadow: '0 0 20px rgba(0, 217, 255, 0.6)'
              }}>
                SECURE POTUS UPLINK
              </h1>
              <p className="text-xs text-slate-400 font-mono mt-1">
                SECURE CHANNEL • REAL-TIME COMMUNICATIONS
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-green-500 font-mono">LIVE</span>
            </div>
          </div>
        </div>

        {/* Messages Area - 3 Column Masonry Layout */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          <div className="columns-1 md:columns-2 lg:columns-3 gap-4">
            {conferenceMessages && conferenceMessages.length > 0 ? (
              conferenceMessages.map((msg) => {
                const senderNpc = findNpcByName(msg.sender);
                const recipientNpc = findNpcByName(msg.recipient);
                return (
                  <MessageCard 
                    key={msg.id} 
                    msg={msg}
                    senderNpc={senderNpc}
                    recipientNpc={recipientNpc}
                  />
                );
              })
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-slate-500 font-mono text-sm">
                  Waiting for conference room messages...
                </p>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area (Optional - for future use) */}
        <div className="flex-shrink-0 border-t border-cyan-400/30 bg-gradient-to-r from-slate-950/90 to-black/90 px-6 py-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type a message..."
              className="flex-1 bg-slate-900/50 border border-cyan-400/30 rounded px-4 py-2 text-sm text-slate-300 placeholder-slate-600 focus:outline-none focus:border-cyan-400/60 font-mono"
            />
            <button
              onClick={handleSend}
              className="px-6 py-2 bg-cyan-500/20 border border-cyan-400/50 rounded text-cyan-400 text-sm font-mono hover:bg-cyan-500/30 transition-colors"
              style={{
                boxShadow: '0 0 15px rgba(0, 217, 255, 0.3)'
              }}
            >
              SEND
            </button>
          </div>
        </div>
      </div>
    </GameLayout>
  );
}
