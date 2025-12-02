import { useState, useEffect, useRef } from 'react';

interface CommandLinkProps {
  turn?: string;
  phase?: string;
  politicalCapital?: number;
  label?: string;
  subject?: string;
  clearance?: string;
  baton?: string;
  message?: string;
  autoStart?: boolean;
}

export function CommandLink({
  turn = '1/8',
  phase = '1/10',
  politicalCapital = 460,
  label = 'COMMAND LINK',
  subject = 'AMERICAN EMBASSY SEIZED IN TEHRAN',
  clearance = 'TOP SECRET',
  baton = 'BATON FIREFLY: Message Decrypted',
  message = `Good evening, Mr. President. This is not a drill. This is a declaration of war against American sovereignty, broadcast live to a watching world.

At 10:30 AM Tehran time, the United States Embassy was stormed. Sixty-six Americans are now hostages. The perpetrators demand the return of the deposed Shah for trial. Ayatollah Khomeini has endorsed the takeover, calling our embassy a "den of spies."

This is the consequence of a quarter-century of resentment, ignited by your decision to admit the Shah for medical treatment. The world is watching. The media narrative is being written in real-time: America held hostage.

Your options are limited and dangerous. This is your Cuban Missile Crisis. The clock is ticking.`,
  autoStart = false
}: CommandLinkProps) {
  const [phaseState, setPhaseState] = useState<'idle' | 'initializing' | 'decrypting' | 'receiving' | 'complete'>('idle');
  const [displayedText, setDisplayedText] = useState('');
  const [headerTyped, setHeaderTyped] = useState({ clearance: '', baton: '', subject: '' });
  const [showCursor, setShowCursor] = useState(true);
  const audioContext = useRef<AudioContext | null>(null);

  const playBeep = (frequency = 600, duration = 30) => {
    if (!audioContext.current) {
      audioContext.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    const oscillator = audioContext.current.createOscillator();
    const gainNode = audioContext.current.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.current.destination);
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    gainNode.gain.setValueAtTime(0.02, audioContext.current.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.current.currentTime + duration / 1000);
    oscillator.start(audioContext.current.currentTime);
    oscillator.stop(audioContext.current.currentTime + duration / 1000);
  };

  const typeText = async (text: string, setter: any, field?: string, speed = 25) => {
    for (let i = 0; i <= text.length; i++) {
      await new Promise(resolve => setTimeout(resolve, speed));
      if (field) {
        setter((prev: any) => ({ ...prev, [field]: text.slice(0, i) }));
      } else {
        setter(text.slice(0, i));
      }
      if (i % 4 === 0) playBeep(500 + Math.random() * 200, 15);
    }
  };

  const startTransmission = async () => {
    setPhaseState('initializing');
    setDisplayedText('');
    setHeaderTyped({ clearance: '', baton: '', subject: '' });

    await new Promise(resolve => setTimeout(resolve, 800));
    playBeep(400, 150);
    
    setPhaseState('decrypting');
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    setPhaseState('receiving');
    await new Promise(resolve => setTimeout(resolve, 300));
    
    await typeText(clearance, setHeaderTyped, 'clearance', 50);
    await new Promise(resolve => setTimeout(resolve, 150));
    await typeText(baton, setHeaderTyped, 'baton', 35);
    await new Promise(resolve => setTimeout(resolve, 150));
    await typeText(subject, setHeaderTyped, 'subject', 30);
    await new Promise(resolve => setTimeout(resolve, 300));
    
    await typeText(message, setDisplayedText, undefined, 12);
    
    setPhaseState('complete');
    playBeep(800, 200);
  };

  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 530);
    return () => clearInterval(cursorInterval);
  }, []);

  useEffect(() => {
    if (autoStart) {
      startTransmission();
    }
  }, [autoStart]);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white p-6 md:p-10 flex items-center justify-center relative overflow-hidden">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600&display=swap');
        
        @keyframes blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 0.4; }
          50% { opacity: 1; }
        }

        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100%); }
        }

        @keyframes borderGlow {
          0%, 100% { box-shadow: -3px 0 10px rgba(196, 30, 58, 0.3); }
          50% { box-shadow: -3px 0 20px rgba(196, 30, 58, 0.6); }
        }

        .scanlines::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: linear-gradient(
            to bottom,
            transparent 50%,
            rgba(255, 255, 255, 0.02) 50%
          );
          background-size: 100% 4px;
          pointer-events: none;
          z-index: 1;
        }

        .scanlines::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 100px;
          background: linear-gradient(
            to bottom,
            rgba(255, 255, 255, 0.03),
            transparent
          );
          animation: scanline 8s linear infinite;
          pointer-events: none;
          z-index: 2;
        }
      `}</style>

      <div className="max-w-4xl w-full relative scanlines">
        
        {/* Main container with left border accent */}
        <div 
          className="bg-white/[0.02] border-l-[3px] border-[#c41e3a] p-8 md:p-12 relative"
          style={{
            animation: phaseState === 'receiving' || phaseState === 'complete' ? 'borderGlow 2s ease-in-out infinite' : 'none'
          }}
        >
          
          {/* Top status bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8 font-['Inter'] text-xs tracking-wider">
            <div className="text-white/50">
              TURN: <span className="text-white">{turn}</span>
              <span className="mx-2 opacity-30">//</span>
              PHASE: <span className="text-white">{phase}</span>
            </div>
            <div className="text-white/50">
              POLITICAL CAPITAL: <span className="text-white">{politicalCapital}</span>
            </div>
          </div>

          {/* Idle state */}
          {phaseState === 'idle' && (
            <div style={{ animation: 'fadeIn 0.5s ease-out' }}>
              <div className="text-[#c41e3a] text-xs font-medium tracking-[3px] mb-3 font-['Inter']">
                {label}
              </div>
              
              <div className="text-2xl md:text-3xl font-semibold tracking-wide mb-10 leading-tight font-['Inter']">
                AWAITING TRANSMISSION
              </div>
              
              <p className="text-base leading-relaxed text-white/80 mb-12 font-['Inter'] font-light">
                Secure channel established. Presidential authentication required to receive classified intelligence briefing.
              </p>
              
              <button
                onClick={startTransmission}
                className="bg-transparent border border-white/30 rounded px-10 py-4 text-xs font-['Inter'] font-medium tracking-[2px] cursor-pointer transition-all duration-200 hover:bg-white/5 hover:border-white/50"
              >
                INITIATE TRANSMISSION
              </button>
            </div>
          )}

          {/* Initializing state */}
          {phaseState === 'initializing' && (
            <div className="flex flex-col gap-5" style={{ animation: 'fadeIn 0.3s ease-out' }}>
              <div className="text-[#c41e3a] text-xs font-medium tracking-[3px] font-['Inter']">
                {label}
              </div>
              <div className="text-lg text-white/60 font-['Inter'] font-light">
                Establishing secure channel<span style={{ animation: 'pulse 1s infinite' }}>...</span>
              </div>
            </div>
          )}

          {/* Decrypting state */}
          {phaseState === 'decrypting' && (
            <div className="flex flex-col gap-5" style={{ animation: 'fadeIn 0.3s ease-out' }}>
              <div className="text-[#c41e3a] text-xs font-medium tracking-[3px] font-['Inter']">
                {label}
              </div>
              <div className="text-lg text-white/60 font-['Inter'] font-light">
                Decrypting transmission<span style={{ animation: 'pulse 1s infinite' }}>...</span>
              </div>
              <div className="font-mono text-xs text-white/30 tracking-wider">
                {Array(3).fill(0).map((_, i) => (
                  <div key={i} className="mb-1">
                    {Array(50).fill(0).map(() => 
                      String.fromCharCode(33 + Math.floor(Math.random() * 94))
                    ).join('')}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Receiving/Complete states */}
          {(phaseState === 'receiving' || phaseState === 'complete') && (
            <div style={{ animation: 'fadeIn 0.3s ease-out' }}>
              
              {/* Security clearance badge */}
              {headerTyped.clearance && (
                <div className="inline-block bg-[#c41e3a] text-white text-[10px] font-medium tracking-[2px] px-3 py-1.5 mb-4 font-['Inter']">
                  {headerTyped.clearance}
                </div>
              )}
              
              {/* Baton line */}
              {headerTyped.baton && (
                <div className="text-white/50 text-xs tracking-wide mb-6 font-['Inter'] font-light">
                  {headerTyped.baton}
                </div>
              )}
              
              {/* Subject */}
              {headerTyped.subject && (
                <div className="text-2xl md:text-3xl font-semibold tracking-wide mb-8 leading-tight font-['Inter']">
                  {headerTyped.subject}
                </div>
              )}
              
              {/* Message body */}
              {displayedText && (
                <div className="text-base leading-relaxed text-white/90 whitespace-pre-wrap font-['Inter'] font-light">
                  {displayedText}
                  {phaseState === 'receiving' && showCursor && (
                    <span className="inline-block w-2 h-5 bg-white/70 ml-0.5" style={{ animation: 'blink 1s step-end infinite' }} />
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
