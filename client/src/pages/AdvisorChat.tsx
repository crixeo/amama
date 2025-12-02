import { useState, useEffect } from 'react';
import { X, ArrowLeft } from 'lucide-react';
import { useParams, useLocation } from 'wouter';
import { useAirtableData } from '@/hooks/useAirtableData';
import { sendMessageToChatbot, replaceMessageVariables } from '@/lib/chatbot';
import { GameLayout } from '@/components/GameLayout';
import { trpc } from '@/lib/trpc';
import ReactMarkdown from 'react-markdown';

export function AdvisorChat() {
  const params = useParams();
  const [, navigate] = useLocation();
  const { npc: npcList, category, button, loading } = useAirtableData();
  
  const npcId = params.npcId;
  // Try matching by both id and npc_id fields
  const npc = npcList.find(n => n.id === npcId || n.npc_id === npcId);
  
  console.log('AdvisorChat render:', { npcId, npc: npc?.name, loading, npcsCount: npcList.length });
  if (!loading && npcList.length > 0 && !npc) {
    const first5 = npcList.slice(0, 5).map(n => ({ id: n.id, npc_id: n.npc_id, name: n.name }));
    console.log('First 5 NPCs:', JSON.stringify(first5, null, 2));
  }
  
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Array<{ from: 'user' | 'npc', text: string, id?: number }>>([]);
  const [bioVisible, setBioVisible] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [encryptionStage, setEncryptionStage] = useState<'encrypting' | 'transmitting' | 'awaiting' | 'decrypting' | null>(null);
  
  // Poll for incoming PRIVATE MESSAGEs from this NPC
  const { data: incomingMessages } = trpc.messages.getByNpc.useQuery(
    { npcName: npc?.name || '', limit: 20 },
    { 
      enabled: !!npc?.name,
      refetchInterval: 3000, // Poll every 3 seconds
    }
  );
  
  // Keyboard shortcut: Shift+Alt+R to reset chat
  const clearAllMessages = trpc.messages.clearAll.useMutation();
  
  useEffect(() => {
    const handleKeyPress = async (e: KeyboardEvent) => {
      if (e.shiftKey && e.altKey && e.key === 'R') {
        e.preventDefault();
        console.log('🔄 Developer Reset triggered');
        
        // 1. Clear all messages in database
        await clearAllMessages.mutateAsync();
        
        // 2. Reset chatbot iframe by reloading it
        const iframe = document.querySelector('iframe') as HTMLIFrameElement;
        if (iframe) {
          iframe.src = iframe.src; // Forces reload
        }
        
        // 3. Clear localStorage
        localStorage.clear();
        
        // 4. Reload the page
        window.location.reload();
      }
    };
    
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [clearAllMessages]);
  
  // Add incoming messages to the chat
  useEffect(() => {
    if (!incomingMessages) return;
    
    incomingMessages.forEach(msg => {
      // Check if we already have this message
      const exists = messages.find(m => m.id === msg.id);
      if (!exists) {
        setMessages(prev => [...prev, { 
          from: 'npc', 
          text: msg.content,
          id: msg.id 
        }]);
      }
    });
  }, [incomingMessages]);

  useEffect(() => {
    if (!loading && !npc) {
      console.log('NPC not found, redirecting to command center');
      navigate('/command-center');
      return;
    }
    
    // Clear messages when switching NPCs
    setMessages([]);
    
    // Trigger bio text reveal animation
    const timer = setTimeout(() => setBioVisible(true), 400);
    
    // Random glitch effect
    const glitchInterval = setInterval(() => {
      setGlitchActive(true);
      setTimeout(() => setGlitchActive(false), 200);
    }, 8000 + Math.random() * 4000);
    
    return () => {
      clearTimeout(timer);
      clearInterval(glitchInterval);
    };
  }, [npc]);

  if (!npc) {
    return null;
  }

  // Filter buttons by category_label matching NPC's category_label AND interface = "AdvisorChat"
  const buttonList = (button || [])
    .filter((btn: any) => 
      btn.category_label === npc?.category_label && btn.interface === 'AdvisorChat'
    )
    .sort((a: any, b: any) => (a.button_id || 0) - (b.button_id || 0));

  // All buttons are now filtered by category in buttonList above
  // No hardcoded button lookups - only show buttons that match the NPC's category

  const handleSend = () => {
    if (!message.trim()) return;
    
    const userMessage = message;
    setMessages(prev => [...prev, { from: 'user', text: userMessage }]);
    setMessage('');
    
    const npcCategory = npc.category_label || '';
    
    const formattedMessage = replaceMessageVariables(
      `Vector: Private Message\nSender: {{SENDER_NAME}}\nRecipient: {{RECIPIENT_NAME}}\n\nMessage Transmission:\n\n${userMessage}`,
      {
        senderName: 'POTUS',
        recipientName: npc.name,
      }
    );
    
    setIsEncrypting(true);
    setEncryptionStage('encrypting');
    
    setTimeout(() => setEncryptionStage('transmitting'), 2500);
    setTimeout(() => setEncryptionStage('awaiting'), 5500);
    
    sendMessageToChatbot(formattedMessage);
    
    setTimeout(() => {
      setEncryptionStage('decrypting');
      setTimeout(() => {
        setIsEncrypting(false);
        setEncryptionStage(null);
      }, 3000);
    }, 9000);
  };

  const handleButtonClick = (button: any) => {
    const buttonMessage = replaceMessageVariables(button.message_sent_to_bot, {
      vector: 'Private Message',
      category: npc.category_label || '',
      recipientName: npc.name,
      recipientRole: npc.role || '',
    });
    
    // Show only the button text in chat, not the full routing message
    setMessages(prev => [...prev, { from: 'user', text: button.button_text || 'Action' }]);
    
    setIsEncrypting(true);
    setEncryptionStage('encrypting');
    
    setTimeout(() => setEncryptionStage('transmitting'), 2500);
    setTimeout(() => setEncryptionStage('awaiting'), 5500);
    
    sendMessageToChatbot(buttonMessage);
    
    setTimeout(() => {
      setEncryptionStage('decrypting');
      setTimeout(() => {
        setIsEncrypting(false);
        setEncryptionStage(null);
      }, 3000);
    }, 9000);
  };

  // Removed handleQuickAction - all buttons now use handleButtonClick
  // Removed relevantButtons - using buttonList filtered by category instead

  const handleClose = () => {
    window.location.href = '/command-center';
  };

  return (
    <GameLayout>
      <div className="p-4 pt-8 flex justify-center h-full overflow-y-auto">
        <div className="relative w-full max-w-5xl">
          <div className={`relative bg-gradient-to-br from-black via-slate-950 to-black border-2 rounded-lg w-full max-h-[90vh] overflow-hidden animate-in slide-in-from-bottom-8 zoom-in-95 duration-700 ${glitchActive ? 'glitch-border' : 'border-cyan-400/60'}`}
            style={{
              boxShadow: `
                0 0 40px rgba(0, 217, 255, 0.4),
                0 0 80px rgba(0, 217, 255, 0.2),
                inset 0 0 60px rgba(0, 217, 255, 0.05)
              `
            }}
          >
            {/* CRT scanlines overlay */}
            <div className="absolute inset-0 pointer-events-none z-50 opacity-20">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-400/5 to-transparent animate-scanline"></div>
              <div className="absolute inset-0" style={{
                backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.15) 0px, rgba(0,0,0,0.15) 1px, transparent 1px, transparent 2px)',
                backgroundSize: '100% 2px'
              }}></div>
            </div>

            {/* Animated scan beam */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              <div className="absolute w-full h-2 bg-gradient-to-b from-transparent via-cyan-400/40 to-transparent blur-sm animate-scan-slow"></div>
            </div>

            {/* Glowing corner brackets - hidden on mobile */}
            <div className="hidden md:block absolute top-0 left-0 w-40 h-40 border-t-4 border-l-4 border-cyan-400 opacity-70 animate-pulse-glow" style={{ transform: 'perspective(1000px) rotateY(-5deg)' }}></div>
            <div className="hidden md:block absolute top-0 right-0 w-40 h-40 border-t-4 border-r-4 border-cyan-400 opacity-70 animate-pulse-glow" style={{ animationDelay: '0.5s', transform: 'perspective(1000px) rotateY(5deg)' }}></div>
            <div className="hidden md:block absolute bottom-0 left-0 w-40 h-40 border-b-4 border-l-4 border-cyan-400 opacity-70 animate-pulse-glow" style={{ animationDelay: '1s', transform: 'perspective(1000px) rotateY(-5deg)' }}></div>
            <div className="hidden md:block absolute bottom-0 right-0 w-40 h-40 border-b-4 border-r-4 border-cyan-400 opacity-70 animate-pulse-glow" style={{ animationDelay: '1.5s', transform: 'perspective(1000px) rotateY(5deg)' }}></div>

            {/* Header */}
            <div className="relative bg-gradient-to-r from-black via-slate-950 to-black border-b-2 border-cyan-400/50 p-4 md:p-8 flex items-center justify-between overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent animate-light-sweep"></div>
              
              <div className="relative flex items-center gap-3 md:gap-8 z-10">
                {npc.seal_url && (
                  <div className="relative" style={{ perspective: '1000px' }}>
                    <div className="absolute inset-0 rounded-full bg-cyan-500/40 blur-2xl animate-pulse-slow"></div>
                    <div className="absolute inset-0 rounded-full bg-blue-500/30 blur-3xl animate-pulse-slow" style={{ animationDelay: '0.5s' }}></div>
                    
                    <div className="relative w-16 h-16 md:w-28 md:h-28 rounded-full border-2 md:border-4 border-cyan-400 p-1 md:p-1.5"
                      style={{
                        boxShadow: `
                          0 0 30px rgba(0, 217, 255, 0.8),
                          0 0 60px rgba(0, 217, 255, 0.4),
                          inset 0 0 30px rgba(0, 217, 255, 0.2)
                        `
                      }}
                    >
                      <div className="w-full h-full rounded-full overflow-hidden">
                        <img 
                          src={npc.seal_url} 
                          alt={`${npc.name} seal`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>
                  </div>
                )}
                
                <div>
                  <div className="text-[10px] md:text-xs text-cyan-400 font-mono tracking-[0.2em] md:tracking-[0.4em] mb-2 md:mb-3">
                    SECURE COMMUNICATION CHANNEL
                  </div>
                  <div className="text-xl md:text-4xl font-bold text-white tracking-wide mb-1 md:mb-2">
                    {npc.name}
                  </div>
                  {npc.role && (
                    <div className="text-xs md:text-sm text-cyan-300/90 font-mono tracking-[0.1em] md:tracking-[0.2em] uppercase">{npc.role}</div>
                  )}
                </div>
              </div>
              
              <button
                onClick={handleClose}
                className="relative text-slate-400 hover:text-cyan-400 transition-all p-2 md:p-4 hover:bg-cyan-500/20 rounded-lg min-h-[44px] min-w-[44px] flex items-center justify-center"
              >
                <X className="w-5 h-5 md:w-7 md:h-7" />
              </button>
            </div>

            {/* Main Content */}
            <div className="flex flex-col md:grid md:grid-cols-3 h-[calc(100vh-200px)] md:h-[600px]">
              {/* Left: Bio Panel */}
              <div className="md:col-span-1 border-b md:border-b-0 md:border-r-2 border-cyan-400/40 p-4 md:p-8 overflow-y-auto bg-gradient-to-b from-black/60 via-black/40 to-black/60">
                <div className="mb-4 md:mb-8">
                  <img 
                    src={npc.photo_url} 
                    alt={npc.name}
                    className="w-full aspect-square object-cover rounded-lg border-2 md:border-4 border-cyan-400/70"
                  />
                </div>
                
                <div className="flex items-center gap-2 mb-3 md:mb-6">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: '0.3s' }}></div>
                    <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-cyan-400 rounded-full animate-pulse" style={{ animationDelay: '0.6s' }}></div>
                  </div>
                  <span className="text-[10px] md:text-xs text-cyan-400 font-mono tracking-wider">CLASSIFIED DOSSIER</span>
                </div>
                
                {npc.bio && (
                  <div className={`text-xs md:text-sm text-slate-300 leading-relaxed font-mono transition-opacity duration-1000 ${bioVisible ? 'opacity-100' : 'opacity-0'}`}>
                    <div className="border-l-2 border-cyan-400/50 pl-3 md:pl-4">
                      {npc.bio}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Chat Area */}
              <div className="md:col-span-2 flex flex-col bg-gradient-to-br from-black/80 via-slate-950/60 to-black/80">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4">
                  {messages.length === 0 && (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center">
                        <div className="relative inline-block mb-4 md:mb-6">
                          <div className="absolute inset-0 bg-cyan-500/30 blur-3xl animate-pulse-slow"></div>
                          <svg className="relative w-12 h-12 md:w-20 md:h-20 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.625 9.75a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375m-13.5 3.01c0 1.6 1.123 2.994 2.707 3.227 1.087.16 2.185.283 3.293.369V21l4.184-4.183a1.14 1.14 0 01.778-.332 48.294 48.294 0 005.83-.498c1.585-.233 2.708-1.626 2.708-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
                          </svg>
                        </div>
                        <div className="text-sm md:text-base text-cyan-400/80 font-mono mb-2 md:mb-3 tracking-wider">[ ENCRYPTED CHANNEL ACTIVE ]</div>
                        <div className="text-xs md:text-sm text-slate-400 font-mono">Awaiting transmission...</div>
                      </div>
                    </div>
                  )}
                  
                  {messages.map((msg, idx) => (
                    <div key={idx} className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[80%] p-3 md:p-4 rounded-lg border ${
                        msg.from === 'user' 
                          ? 'bg-cyan-900/30 border-cyan-400/50 text-cyan-100' 
                          : 'bg-slate-900/50 border-slate-600/50 text-slate-200'
                      }`}>
                        <div className="text-xs md:text-sm font-mono prose prose-invert prose-sm max-w-none [&_p]:mb-4 [&_strong]:font-bold [&_strong]:text-cyan-300">
                          <ReactMarkdown>{msg.text}</ReactMarkdown>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {isEncrypting && (
                    <div className="flex justify-center">
                      <div className="bg-slate-900/80 border-2 border-cyan-400/60 rounded-lg p-4 md:p-6 text-center">
                        <div className="text-cyan-400 font-mono text-xs md:text-sm mb-2 md:mb-3 tracking-wider">
                          [ {encryptionStage?.toUpperCase()} ]
                        </div>
                        <div className="text-slate-400 text-[10px] md:text-xs font-mono">
                          {encryptionStage === 'encrypting' && 'Encrypting message...'}
                          {encryptionStage === 'transmitting' && 'Transmitting via secure channel...'}
                          {encryptionStage === 'awaiting' && 'Awaiting transmission...'}
                          {encryptionStage === 'decrypting' && 'Decrypting response...'}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Input Area */}
                <div className="border-t-2 border-cyan-400/40 p-4 md:p-6 bg-black/60">
                  {/* Category-filtered Buttons */}
                  {buttonList.length > 0 && (
                    <div className="mb-3 md:mb-4 flex flex-wrap gap-2">
                      {buttonList.map((btn: any) => (
                        <button
                          key={btn.id}
                          onClick={() => handleButtonClick(btn)}
                          className="px-3 py-1.5 md:px-4 md:py-2 bg-cyan-900/30 hover:bg-cyan-800/50 border border-cyan-400/50 hover:border-cyan-400 text-cyan-300 text-xs md:text-sm font-mono rounded transition-all"
                        >
                          {btn.button_text}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  <div className="flex gap-2 md:gap-3">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                      placeholder="Type your message..."
                      className="flex-1 bg-slate-900/50 border-2 border-cyan-400/50 focus:border-cyan-400 rounded-lg px-3 py-2 md:px-4 md:py-3 text-cyan-100 placeholder-slate-500 font-mono text-xs md:text-sm outline-none transition-all"
                    />
                    <button
                      onClick={handleSend}
                      className="px-4 py-2 md:px-6 md:py-3 bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs md:text-sm rounded-lg transition-all min-h-[44px]"
                    >
                      SEND
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </GameLayout>
  );
}
