import { ReactNode } from 'react';
import { NpcNavigator } from './NpcNavigator';
import { useLocation } from 'wouter';

interface GameLayoutProps {
  children: ReactNode;
}

export function GameLayout({ children }: GameLayoutProps) {
  const [, navigate] = useLocation();

  return (
    <div className="h-screen bg-black flex overflow-hidden">
      {/* Left sidebar - NPC Navigator */}
      <div className="w-80 h-full border-r border-white/10 bg-black/40 backdrop-blur-sm overflow-y-scroll" style={{ scrollbarWidth: 'auto', scrollbarColor: '#00d9ff #1e293b' }}>
        <NpcNavigator />
      </div>
      
      {/* Center content area */}
      <div className="flex-1 h-full overflow-y-auto">
        {children}
      </div>

      {/* Right sidebar - Political Capital */}
      <div className="w-80 h-full border-l border-white/10 bg-black/40 backdrop-blur-sm overflow-y-scroll" style={{ scrollbarWidth: 'auto', scrollbarColor: '#00d9ff #1e293b' }}>
        <div className="p-6">
          {/* Political Capital */}
          <div className="p-4 bg-cyan-500/10 border border-cyan-500/30 rounded">
            <div className="text-cyan-400/70 text-xs font-mono mb-2">POLITICAL CAPITAL</div>
            <div className="text-4xl font-bold text-cyan-400">460</div>
          </div>
        </div>
      </div>
    </div>
  );
}
