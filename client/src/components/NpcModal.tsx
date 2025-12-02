import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import type { NPC, BUTTON } from '@/hooks/useAirtableData';
import { sendMessageToChatbot, replaceMessageVariables } from '@/lib/chatbot';

interface NpcModalProps {
  npc: NPC;
  button: BUTTON[];
  onClose: () => void;
  onSendMessage: (message: string) => void;
}

export function NpcModal({ npc, button, onClose, onSendMessage }: NpcModalProps) {
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState<Array<{ from: 'user' | 'npc', text: string }>>([]);
  const [bioVisible, setBioVisible] = useState(false);
  const [glitchActive, setGlitchActive] = useState(false);
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [encryptionStage, setEncryptionStage] = useState<'encrypting' | 'transmitting' | 'awaiting' | 'decrypting' | null>(null);

  useEffect(() => {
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
  }, []);

  const handleSend = () => {
    if (!message.trim()) return;
    
    const userMessage = message;
    setMessages(prev => [...prev, { from: 'user', text: userMessage }]);
    setMessage('');
    
    // Get NPC's category
    const npcCategory = npc.category_label || '';
    
    // Format message with routing metadata
    const formattedMessage = replaceMessageVariables(
      `[ROUTE]\nVector: Private Message\nNPC Category ID: {{CATEGORY}}\nSender NPC ID: {{SENDER_ID}}\nRecipient NPC ID: {{RECIPIENT_ID}}\n[/ROUTE]\n\nMessage Transmission:\n\n${userMessage}`,
      {
        category: npcCategory,
        senderId: '999',
        recipientId: npc.id,
      }
    );
    
    // Start encryption theater
    setIsEncrypting(true);
    setEncryptionStage('encrypting');
    
    // Encryption sequence - slowed down for dramatic effect
    setTimeout(() => setEncryptionStage('transmitting'), 2500);
    setTimeout(() => setEncryptionStage('awaiting'), 5500);
    
    // Send message to George via Botpress
    sendMessageToChatbot(formattedMessage);
    
    // Response will come via webhook
    setTimeout(() => {
      setEncryptionStage('decrypting');
      setTimeout(() => {
        setIsEncrypting(false);
        setEncryptionStage(null);
      }, 3000);
    }, 9000);
  };

  const handleButtonClick = (button: BUTTON) => {
    // Get NPC's category
    const npcCategory = npc.category_label || '';
    
    // Replace all variables in the button message
    const buttonMessage = replaceMessageVariables(button.message_sent_to_bot, {
      vector: 'Private Message',
      category: npcCategory,
      npcId: npc.id,
      npcName: npc.name,
      npcRole: npc.role || '',
      senderId: '999', // POTUS
      senderName: 'POTUS',
      senderRole: 'President of the United States',
      recipientId: npc.id,
      recipientName: npc.name,
      recipientRole: npc.role || '',
    });
    
    setMessages(prev => [...prev, { from: 'user', text: buttonMessage }]);
    
    // Start encryption theater
    setIsEncrypting(true);
    setEncryptionStage('encrypting');
    
    // Encryption sequence - slowed down for dramatic effect
    setTimeout(() => setEncryptionStage('transmitting'), 2500);
    setTimeout(() => setEncryptionStage('awaiting'), 5500);
    
    // Send message to George via Botpress
    sendMessageToChatbot(buttonMessage);
    
    // Response will come via webhook and be displayed via polling
    // For now, keep encryption theater running
    setTimeout(() => {
      setEncryptionStage('decrypting');
      setTimeout(() => {
        // Response will be handled by message polling in parent component
        setIsEncrypting(false);
        setEncryptionStage(null);
      }, 3000);
    }, 9000);
  };

  const relevantButtons = button.filter(btn => 
    btn.trigger === 'NPC Button' &&
    npc.category_label && btn.category_label === npc.category_label
  );

  return (
    <div className="fixed inset-y-0 left-0 md:left-64 right-0 bg-black z-50 flex items-center justify-center p-4 animate-in fade-in duration-500">
      {/* Centered modal container */}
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

        {/* Glowing corner brackets with 3D depth - hidden on mobile */}
        <div className="hidden md:block absolute top-0 left-0 w-40 h-40 border-t-4 border-l-4 border-cyan-400 opacity-70 animate-pulse-glow" style={{ transform: 'perspective(1000px) rotateY(-5deg)' }}></div>
        <div className="hidden md:block absolute top-0 right-0 w-40 h-40 border-t-4 border-r-4 border-cyan-400 opacity-70 animate-pulse-glow" style={{ animationDelay: '0.5s', transform: 'perspective(1000px) rotateY(5deg)' }}></div>
        <div className="hidden md:block absolute bottom-0 left-0 w-40 h-40 border-b-4 border-l-4 border-cyan-400 opacity-70 animate-pulse-glow" style={{ animationDelay: '1s', transform: 'perspective(1000px) rotateY(-5deg)' }}></div>
        <div className="hidden md:block absolute bottom-0 right-0 w-40 h-40 border-b-4 border-r-4 border-cyan-400 opacity-70 animate-pulse-glow" style={{ animationDelay: '1.5s', transform: 'perspective(1000px) rotateY(5deg)' }}></div>

        {/* Header */}
        <div className="relative bg-gradient-to-r from-black via-slate-950 to-black border-b-2 border-cyan-400/50 p-4 md:p-8 flex items-center justify-between overflow-hidden">
          {/* Animated light sweep */}
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/10 to-transparent animate-light-sweep"></div>
          
          <div className="relative flex items-center gap-3 md:gap-8 z-10">
            {/* Seal with radar sweep and 3D transform */}
            {npc.seal_url && (
              <div className="relative" style={{ perspective: '1000px' }}>
                {/* Multi-layer glow with chromatic aberration */}
                <div className="absolute inset-0 rounded-full bg-cyan-500/40 blur-2xl animate-pulse-slow"></div>
                <div className="absolute inset-0 rounded-full bg-blue-500/30 blur-3xl animate-pulse-slow" style={{ animationDelay: '0.5s' }}></div>
                <div className="absolute inset-0 rounded-full bg-cyan-300/20 blur-xl animate-pulse-slow" style={{ animationDelay: '1s' }}></div>
                
                {/* Radar sweep */}
                <div className="absolute inset-0 rounded-full overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent animate-radar-sweep" style={{
                    transformOrigin: 'center',
                    clipPath: 'polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 0%)'
                  }}></div>
                </div>
                
                {/* Rotating energy ring */}
                <div className="absolute inset-0 rounded-full border-2 border-cyan-400/30 animate-spin-slow"></div>
                <div className="absolute inset-0 rounded-full border-2 border-cyan-400/20 animate-spin-reverse" style={{ animationDelay: '1s' }}></div>
                
                {/* Main seal with 3D tilt */}
                <div className="relative w-16 h-16 md:w-28 md:h-28 rounded-full border-2 md:border-4 border-cyan-400 p-1 md:p-1.5 animate-float-subtle"
                  style={{
                    boxShadow: `
                      0 0 30px rgba(0, 217, 255, 0.8),
                      0 0 60px rgba(0, 217, 255, 0.4),
                      inset 0 0 30px rgba(0, 217, 255, 0.2)
                    `,
                    transform: 'rotateX(10deg) rotateY(-10deg)',
                    transformStyle: 'preserve-3d'
                  }}
                >
                  <div className="w-full h-full rounded-full overflow-hidden relative">
                    <img 
                      src={npc.seal_url} 
                      alt={`${npc.name} seal`}
                      className="w-full h-full object-cover"
                      style={{ transform: 'translateZ(20px)' }}
                    />
                    {/* Holographic overlay */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400/20 via-transparent to-blue-400/20 animate-shimmer-fast"></div>
                  </div>
                </div>
              </div>
            )}
            
            {/* Title with glitch effect */}
            <div className={glitchActive ? 'glitch-text' : ''}>
              <div className="text-[10px] md:text-xs text-cyan-400 font-mono tracking-[0.2em] md:tracking-[0.4em] mb-2 md:mb-3 animate-pulse-fast flex items-center gap-2 md:gap-3">
                <div className="flex gap-1">
                  <div className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 bg-cyan-400 rounded-full animate-ping"></div>
                  <div className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 bg-cyan-400 rounded-full animate-ping" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 bg-cyan-400 rounded-full animate-ping" style={{ animationDelay: '0.4s' }}></div>
                </div>
                <span className="relative">
                  SECURE COMMUNICATION CHANNEL
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-blue-400 opacity-50 blur-sm"></div>
                </span>
              </div>
              <div className="text-xl md:text-4xl font-bold text-white tracking-wide mb-1 md:mb-2 relative"
                style={{
                  textShadow: `
                    0 0 20px rgba(0, 217, 255, 0.8),
                    0 0 40px rgba(0, 217, 255, 0.4),
                    2px 2px 0 rgba(255, 0, 255, 0.1),
                    -2px -2px 0 rgba(0, 255, 255, 0.1)
                  `
                }}
              >
                {npc.name}
              </div>
              {npc.role && (
                <div className="text-xs md:text-sm text-cyan-300/90 font-mono tracking-[0.1em] md:tracking-[0.2em] uppercase">{npc.role}</div>
              )}
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="relative text-slate-400 hover:text-cyan-400 transition-all duration-300 p-2 md:p-4 hover:bg-cyan-500/20 rounded-lg border-2 border-transparent hover:border-cyan-400/60 group z-10 min-h-[44px] min-w-[44px] flex items-center justify-center"
            style={{ transform: 'perspective(500px) rotateY(0deg)' }}
          >
            <X className="w-5 h-5 md:w-7 md:h-7 group-hover:rotate-90 transition-transform duration-500" />
            <div className="absolute inset-0 bg-cyan-500/0 group-hover:bg-cyan-500/30 blur-2xl transition-all duration-300"></div>
          </button>
        </div>

        {/* Main Content */}
        <div className="flex flex-col md:grid md:grid-cols-3 h-[calc(100vh-80px)] md:h-[calc(90vh-160px)]">
          {/* Left: Bio Panel */}
          <div className="relative md:col-span-1 border-b md:border-b-0 md:border-r-2 border-cyan-400/40 p-4 md:p-8 overflow-y-auto bg-gradient-to-b from-black/60 via-black/40 to-black/60 max-h-[60vh] md:max-h-none">
            {/* Animated side accent with depth */}
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-transparent via-cyan-400 to-transparent animate-pulse-slow"></div>
            <div className="absolute left-1 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-blue-400/50 to-transparent animate-pulse-slow" style={{ animationDelay: '0.5s' }}></div>
            
            {/* Photo with advanced holographic effects */}
            <div className="mb-4 md:mb-8">
              <div className="relative group" style={{ perspective: '1200px' }}>
                {/* Outer energy field */}
                <div className="absolute -inset-4 bg-gradient-to-br from-cyan-500/40 via-blue-500/30 to-cyan-500/40 blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-700 animate-pulse-slow"></div>
                
                {/* Vertical scanning beam */}
                <div className="absolute inset-0 overflow-hidden rounded-lg">
                  <div className="absolute w-full h-3 bg-gradient-to-b from-transparent via-cyan-400/60 to-transparent blur-md animate-scan-vertical-slow"></div>
                </div>
                
                {/* Data grid overlay */}
                <div className="absolute inset-0 opacity-20 pointer-events-none">
                  <div className="w-full h-full" style={{
                    backgroundImage: `
                      linear-gradient(#00d9ff 1px, transparent 1px),
                      linear-gradient(90deg, #00d9ff 1px, transparent 1px)
                    `,
                    backgroundSize: '20px 20px'
                  }}></div>
                </div>
                
                <div className="relative group-hover:scale-[1.02] transition-transform duration-700"
                  style={{
                    transform: 'rotateX(5deg) rotateY(-5deg)',
                    transformStyle: 'preserve-3d',
                    transition: 'transform 0.7s ease-out'
                  }}
                >
                  <img 
                    src={npc.photo_url} 
                    alt={npc.name}
                    className="relative w-full aspect-square object-cover rounded-lg border-2 md:border-4 border-cyan-400/70 group-hover:border-cyan-300"
                    style={{
                      boxShadow: `
                        0 0 30px rgba(0, 217, 255, 0.5),
                        0 0 60px rgba(0, 217, 255, 0.3),
                        inset 0 0 40px rgba(0, 217, 255, 0.1)
                      `,
                      transform: 'translateZ(30px)',
                      filter: 'contrast(1.1) brightness(1.05)'
                    }}
                  />
                  
                  {/* Animated corner brackets with 3D depth */}
                  <div className="absolute top-0 left-0 w-4 h-4 md:w-8 md:h-8 border-t-2 md:border-t-4 border-l-2 md:border-l-4 border-cyan-300 animate-pulse-glow" style={{ transform: 'translateZ(40px)' }}></div>
                  <div className="absolute top-0 right-0 w-4 h-4 md:w-8 md:h-8 border-t-2 md:border-t-4 border-r-2 md:border-r-4 border-cyan-300 animate-pulse-glow" style={{ animationDelay: '0.2s', transform: 'translateZ(40px)' }}></div>
                  <div className="absolute bottom-0 left-0 w-4 h-4 md:w-8 md:h-8 border-b-2 md:border-b-4 border-l-2 md:border-l-4 border-cyan-300 animate-pulse-glow" style={{ animationDelay: '0.4s', transform: 'translateZ(40px)' }}></div>
                  <div className="absolute bottom-0 right-0 w-4 h-4 md:w-8 md:h-8 border-b-2 md:border-b-4 border-r-2 md:border-r-4 border-cyan-300 animate-pulse-glow" style={{ animationDelay: '0.6s', transform: 'translateZ(40px)' }}></div>
                  
                  {/* Chromatic aberration overlay */}
                  <div className="absolute inset-0 bg-gradient-to-tr from-cyan-400/10 via-transparent to-blue-400/10 opacity-0 group-hover:opacity-100 animate-shimmer-fast pointer-events-none rounded-lg" style={{ mixBlendMode: 'screen' }}></div>
                  
                  {/* Holographic scan lines */}
                  <div className="absolute inset-0 opacity-30 pointer-events-none rounded-lg" style={{
                    backgroundImage: 'repeating-linear-gradient(0deg, rgba(0, 217, 255, 0.03) 0px, rgba(0, 217, 255, 0.03) 1px, transparent 1px, transparent 4px)'
                  }}></div>
                </div>
              </div>
            </div>

            {/* Bio Section with advanced reveal */}
            {npc.bio && (
              <div className={`transition-all duration-1000 ${bioVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
                <div className="text-cyan-400 text-[10px] md:text-xs font-mono tracking-[0.2em] md:tracking-[0.3em] mb-3 md:mb-5 flex items-center gap-2 md:gap-4">
                  <div className="flex gap-1">
                    <div className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 bg-cyan-400 rounded-full animate-pulse-fast"></div>
                    <div className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 bg-cyan-400 rounded-full animate-pulse-fast" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 bg-cyan-400 rounded-full animate-pulse-fast" style={{ animationDelay: '0.4s' }}></div>
                  </div>
                  <span className="relative">
                    CLASSIFIED DOSSIER
                    <div className="absolute -bottom-1 left-0 right-0 h-px bg-gradient-to-r from-cyan-400 via-cyan-400/50 to-transparent"></div>
                  </span>
                </div>
                <div className="relative pl-3 md:pl-6">
                  {/* Multi-layer glowing border */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-cyan-400/70 via-cyan-400 to-cyan-400/70"></div>
                  <div className="absolute left-1 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-cyan-300/60 to-transparent animate-pulse-slow"></div>
                  <div className="absolute left-2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-blue-400/40 to-transparent animate-pulse-slow" style={{ animationDelay: '0.5s' }}></div>
                  
                  <div className="text-slate-200 text-xs md:text-sm leading-relaxed space-y-2 md:space-y-4 font-light">
                    {npc.bio.split('\n').map((paragraph, idx) => (
                      <p 
                        key={idx}
                        className="animate-in fade-in slide-in-from-left-4 duration-1000 relative"
                        style={{ 
                          animationDelay: `${idx * 0.3}s`,
                          textShadow: '0 0 10px rgba(0, 217, 255, 0.1)'
                        }}
                      >
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Quick Actions with advanced hover */}
            {relevantButtons.length > 0 && (
              <div className="mt-4 md:mt-8 animate-in fade-in slide-in-from-bottom-4 duration-1000" style={{ animationDelay: '1s' }}>
                <div className="text-cyan-400 text-[10px] md:text-xs font-mono tracking-[0.2em] md:tracking-[0.3em] mb-3 md:mb-4 flex items-center gap-2 md:gap-3">
                  <div className="w-1.5 h-1.5 md:w-2.5 md:h-2.5 bg-cyan-400 rounded-full animate-pulse-fast"></div>
                  <span>QUICK ACTIONS</span>
                </div>
                <div className="space-y-2 md:space-y-3">
                  {relevantButtons.slice(0, 4).map((button, idx) => (
                    <button
                      key={button.id}
                      onClick={() => handleButtonClick(button)}
                      className="relative w-full bg-gradient-to-r from-slate-950/80 to-slate-900/80 hover:from-cyan-500/30 hover:to-cyan-600/30 border-2 border-cyan-500/40 hover:border-cyan-400 text-cyan-400 hover:text-cyan-300 text-[10px] md:text-xs font-mono py-2.5 md:py-3.5 px-3 md:px-5 rounded-lg transition-all duration-300 text-left group overflow-hidden min-h-[44px]"
                      style={{ 
                        animationDelay: `${idx * 0.15}s`,
                        boxShadow: '0 0 20px rgba(0, 217, 255, 0.1)',
                        transform: 'perspective(500px) rotateX(0deg)'
                      }}
                    >
                      {/* Animated light sweep */}
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-400/30 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                      
                      {/* Glow effect */}
                      <div className="absolute inset-0 bg-cyan-500/0 group-hover:bg-cyan-500/20 blur-xl transition-all duration-300"></div>
                      
                      <span className="relative flex items-center gap-3">
                        <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full group-hover:animate-ping"></div>
                        {button.button_text}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right: Message Panel */}
          <div className="md:col-span-2 flex flex-col relative flex-1">
            {/* Animated dot pattern background */}
            <div className="absolute inset-0 opacity-8">
              <div className="absolute inset-0" style={{
                backgroundImage: `radial-gradient(circle at 3px 3px, #00d9ff 1px, transparent 0)`,
                backgroundSize: '50px 50px',
                animation: 'backgroundDrift 30s linear infinite'
              }}></div>
            </div>

            {/* Messages */}
            <div className="relative flex-1 p-4 md:p-8 overflow-y-auto space-y-3 md:space-y-5">
              {messages.length === 0 ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center animate-in fade-in zoom-in-95 duration-1000">
                    <div className="text-5xl md:text-8xl mb-4 md:mb-8 opacity-20 animate-pulse-slow filter drop-shadow-[0_0_30px_rgba(0,217,255,0.3)]">📡</div>
                    <div className="text-cyan-400/70 text-xs md:text-sm font-mono tracking-[0.2em] md:tracking-[0.3em] mb-2 md:mb-3 flex items-center justify-center gap-2 md:gap-3">
                      <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-cyan-400 rounded-full animate-ping"></div>
                      <span className="text-[10px] md:text-xs">[ ENCRYPTED CHANNEL ACTIVE ]</span>
                      <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-cyan-400 rounded-full animate-ping"></div>
                    </div>
                    <div className="text-slate-500 text-xs md:text-sm font-mono flex items-center justify-center gap-2 md:gap-3">
                      <div className="w-2 h-2 md:w-2.5 md:h-2.5 bg-cyan-400 rounded-full animate-ping"></div>
                      <span className="animate-pulse">Awaiting transmission...</span>
                    </div>
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.from === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-4 fade-in duration-500`}
                    >
                      <div
                        className={`relative max-w-[85%] md:max-w-[75%] p-3 md:p-5 rounded-lg backdrop-blur-sm ${
                          msg.from === 'user'
                            ? 'bg-gradient-to-br from-cyan-500/40 via-cyan-600/30 to-cyan-500/40 border-2 border-cyan-400/80 text-white'
                            : 'bg-gradient-to-br from-slate-800/90 via-slate-900/90 to-slate-800/90 border-2 border-slate-600/60 text-slate-200'
                        }`}
                        style={{
                          boxShadow: msg.from === 'user' 
                            ? '0 0 30px rgba(0, 217, 255, 0.4), 0 0 60px rgba(0, 217, 255, 0.2)'
                            : '0 0 20px rgba(0, 0, 0, 0.5)'
                        }}
                      >
                        {/* Message glow */}
                        {msg.from === 'user' && (
                          <div className="absolute inset-0 bg-cyan-500/30 blur-2xl -z-10 animate-pulse-slow"></div>
                        )}
                        
                        <div className="text-[10px] md:text-xs font-mono text-cyan-400 mb-2 md:mb-3 tracking-[0.1em] md:tracking-[0.2em] flex items-center gap-1.5 md:gap-2.5">
                          <div className="w-1.5 h-1.5 md:w-2 md:h-2 bg-cyan-400 rounded-full animate-pulse-fast"></div>
                          {msg.from === 'user' ? 'YOU' : npc.short_name || npc.name.toUpperCase()}
                        </div>
                        <div className="text-xs md:text-sm leading-relaxed">{msg.text}</div>
                      </div>
                    </div>
                  ))}
                  
                  {/* Encryption Theater */}
                  {isEncrypting && (
                    <div className="flex justify-center animate-in fade-in slide-in-from-bottom-4 duration-500">
                      <div className="relative max-w-[90%] p-4 md:p-6 rounded-lg backdrop-blur-sm bg-gradient-to-br from-cyan-500/20 via-cyan-600/10 to-cyan-500/20 border-2 border-cyan-400/60"
                        style={{
                          boxShadow: '0 0 40px rgba(0, 217, 255, 0.3), 0 0 80px rgba(0, 217, 255, 0.15)'
                        }}
                      >
                        {/* Pulsing glow */}
                        <div className="absolute inset-0 bg-cyan-500/20 blur-3xl -z-10 animate-pulse"></div>
                        
                        {/* Stage-specific content */}
                        {encryptionStage === 'encrypting' && (
                          <div className="text-center space-y-3">
                            <div className="text-cyan-400 text-xs md:text-sm font-mono tracking-[0.3em] animate-pulse flex items-center justify-center gap-3">
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                              <span>ENCRYPTING MESSAGE</span>
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                            </div>
                            <div className="flex gap-1 justify-center overflow-hidden">
                              {[...Array(20)].map((_, i) => (
                                <div
                                  key={i}
                                  className="text-cyan-400/60 font-mono text-xs animate-pulse"
                                  style={{ animationDelay: `${i * 0.05}s` }}
                                >
                                  {Math.random() > 0.5 ? '1' : '0'}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {encryptionStage === 'transmitting' && (
                          <div className="text-center space-y-3">
                            <div className="text-cyan-400 text-xs md:text-sm font-mono tracking-[0.3em] flex items-center justify-center gap-3">
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                              <span>TRANSMITTING TO {npc.short_name || npc.name.toUpperCase()}</span>
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                            </div>
                            <div className="text-cyan-400/60 text-xs font-mono space-y-1">
                              <div className="animate-pulse">→ Establishing secure connection...</div>
                              <div className="animate-pulse" style={{ animationDelay: '0.2s' }}>→ Authenticating clearance level...</div>
                              <div className="animate-pulse" style={{ animationDelay: '0.4s' }}>→ Routing through encrypted channels...</div>
                            </div>
                          </div>
                        )}
                        
                        {encryptionStage === 'awaiting' && (
                          <div className="text-center space-y-3">
                            <div className="text-cyan-400 text-xs md:text-sm font-mono tracking-[0.3em] flex items-center justify-center gap-3">
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                              <span>AWAITING RESPONSE</span>
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                            </div>
                            <div className="flex items-center justify-center gap-2">
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce"></div>
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                          </div>
                        )}
                        
                        {encryptionStage === 'decrypting' && (
                          <div className="text-center space-y-3">
                            <div className="text-cyan-400 text-xs md:text-sm font-mono tracking-[0.3em] animate-pulse flex items-center justify-center gap-3">
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                              <span>DECRYPTING RESPONSE</span>
                              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-ping"></div>
                            </div>
                            <div className="flex gap-1 justify-center overflow-hidden">
                              {[...Array(20)].map((_, i) => (
                                <div
                                  key={i}
                                  className="text-cyan-400/60 font-mono text-xs animate-pulse"
                                  style={{ animationDelay: `${i * 0.05}s` }}
                                >
                                  {String.fromCharCode(65 + Math.floor(Math.random() * 26))}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Input with terminal styling */}
            <div className="relative border-t-2 border-cyan-400/40 p-3 md:p-8 bg-gradient-to-t from-black/80 via-black/60 to-black/40">
              {/* Glowing top border */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-cyan-400/60 to-transparent"></div>
              <div className="absolute top-1 left-0 right-0 h-px bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent"></div>
              
              <div className="flex gap-2 md:gap-4">
                <div className="relative flex-1 group">
                  {/* Input glow effect */}
                  <div className="absolute inset-0 bg-cyan-500/20 blur-2xl opacity-0 focus-within:opacity-100 transition-opacity duration-500"></div>
                  
                  <input
                    type="text"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Type your message..."
                    className="relative w-full bg-slate-950/90 border-2 md:border-3 border-cyan-500/40 focus:border-cyan-400 rounded-lg px-3 md:px-6 py-3 md:py-4 text-white placeholder-slate-600 outline-none font-mono text-xs md:text-sm transition-all duration-300 shadow-inner"
                    style={{
                      boxShadow: 'inset 0 0 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(0, 217, 255, 0.1)'
                    }}
                  />
                </div>
                
                <button
                  onClick={handleSend}
                  disabled={!message.trim()}
                  className="relative bg-gradient-to-r from-cyan-500 via-cyan-600 to-cyan-500 hover:from-cyan-400 hover:via-cyan-500 hover:to-cyan-400 disabled:from-slate-900 disabled:to-slate-950 disabled:text-slate-700 text-black font-bold px-6 md:px-10 py-3 md:py-4 rounded-lg transition-all duration-300 font-mono text-xs md:text-sm shadow-lg disabled:shadow-none group overflow-hidden min-h-[44px]"
                  style={{
                    boxShadow: message.trim() ? '0 0 30px rgba(0, 217, 255, 0.5), 0 0 60px rgba(0, 217, 255, 0.3)' : 'none'
                  }}
                >
                  {/* Button energy sweep */}
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>
                  
                  {/* Glow pulse */}
                  <div className="absolute inset-0 bg-cyan-400/0 group-hover:bg-cyan-400/30 blur-2xl transition-all duration-300"></div>
                  
                  <span className="relative tracking-[0.2em]">SEND</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes matrixFall {
          0% { transform: translateY(-100%); opacity: 0; }
          10% { opacity: 0.4; }
          90% { opacity: 0.4; }
          100% { transform: translateY(100vh); opacity: 0; }
        }
        
        @keyframes hexPulse {
          0%, 100% { transform: scale(1); opacity: 0.3; }
          50% { transform: scale(1.5); opacity: 0.6; }
        }
        
        @keyframes float3D {
          0%, 100% { transform: translate(0, 0) translateZ(0); }
          25% { transform: translate(20px, -30px) translateZ(20px); }
          50% { transform: translate(-15px, -60px) translateZ(40px); }
          75% { transform: translate(-25px, -30px) translateZ(20px); }
        }
        
        @keyframes scan-slow {
          0% { top: -10%; }
          100% { top: 110%; }
        }
        
        @keyframes scan-vertical-slow {
          0% { top: -15%; }
          100% { top: 115%; }
        }
        
        @keyframes pulse-glow {
          0%, 100% { opacity: 0.5; filter: drop-shadow(0 0 5px rgba(0, 217, 255, 0.5)); }
          50% { opacity: 1; filter: drop-shadow(0 0 15px rgba(0, 217, 255, 1)); }
        }
        
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 0.8; }
        }
        
        @keyframes pulse-fast {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        
        @keyframes shimmer-fast {
          0% { transform: translate(-100%, -100%) rotate(0deg); }
          100% { transform: translate(100%, 100%) rotate(360deg); }
        }
        
        @keyframes light-sweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
        
        @keyframes radar-sweep {
          0% { transform: rotate(0deg); opacity: 0.3; }
          100% { transform: rotate(360deg); opacity: 0.3; }
        }
        
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        
        @keyframes float-subtle {
          0%, 100% { transform: rotateX(10deg) rotateY(-10deg) translateY(0); }
          50% { transform: rotateX(10deg) rotateY(-10deg) translateY(-5px); }
        }
        
        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }
        
        @keyframes backgroundDrift {
          0% { transform: translate(0, 0); }
          100% { transform: translate(50px, 50px); }
        }
        
        .animate-scan-slow {
          animation: scan-slow 4s linear infinite;
        }
        
        .animate-scan-vertical-slow {
          animation: scan-vertical-slow 5s linear infinite;
        }
        
        .animate-pulse-glow {
          animation: pulse-glow 2s ease-in-out infinite;
        }
        
        .animate-pulse-slow {
          animation: pulse-slow 3s ease-in-out infinite;
        }
        
        .animate-pulse-fast {
          animation: pulse-fast 1.5s ease-in-out infinite;
        }
        
        .animate-shimmer-fast {
          animation: shimmer-fast 2s linear infinite;
        }
        
        .animate-light-sweep {
          animation: light-sweep 4s linear infinite;
        }
        
        .animate-radar-sweep {
          animation: radar-sweep 4s linear infinite;
        }
        
        .animate-spin-slow {
          animation: spin-slow 10s linear infinite;
        }
        
        .animate-spin-reverse {
          animation: spin-reverse 8s linear infinite;
        }
        
        .animate-float-subtle {
          animation: float-subtle 6s ease-in-out infinite;
        }
        
        .animate-scanline {
          animation: scanline 8s linear infinite;
        }
        
        .glitch-border {
          animation: glitch-anim 0.3s infinite;
        }
        
        .glitch-text {
          animation: glitch-text-anim 0.3s infinite;
        }
        
        @keyframes glitch-anim {
          0% { border-color: rgba(0, 217, 255, 0.6); }
          20% { border-color: rgba(255, 0, 255, 0.6); transform: translate(2px, 0); }
          40% { border-color: rgba(0, 255, 255, 0.6); transform: translate(-2px, 0); }
          60% { border-color: rgba(0, 217, 255, 0.6); transform: translate(0, 2px); }
          80% { border-color: rgba(255, 0, 255, 0.6); transform: translate(0, -2px); }
          100% { border-color: rgba(0, 217, 255, 0.6); transform: translate(0, 0); }
        }
        
        @keyframes glitch-text-anim {
          0% { text-shadow: 0 0 20px rgba(0, 217, 255, 0.8); }
          20% { text-shadow: 2px 0 0 rgba(255, 0, 255, 0.8), -2px 0 0 rgba(0, 255, 255, 0.8); }
          40% { text-shadow: -2px 0 0 rgba(255, 0, 255, 0.8), 2px 0 0 rgba(0, 255, 255, 0.8); }
          60% { text-shadow: 0 2px 0 rgba(255, 0, 255, 0.8), 0 -2px 0 rgba(0, 255, 255, 0.8); }
          80% { text-shadow: 0 -2px 0 rgba(255, 0, 255, 0.8), 0 2px 0 rgba(0, 255, 255, 0.8); }
          100% { text-shadow: 0 0 20px rgba(0, 217, 255, 0.8); }
        }
      `}</style>
      </div>
    </div>
  );
}
