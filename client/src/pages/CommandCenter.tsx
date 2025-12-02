import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { useLocation } from 'wouter';
import { GameLayout } from '@/components/GameLayout';
import { useAirtableData, type NPC } from '@/hooks/useAirtableData';

export default function CommandCenter() {
  const [, setLocation] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { button } = useAirtableData();

  const handleNpcSelect = (npc: NPC) => {
    setLocation(`/advisor/${npc.id}`);
    setSidebarOpen(false);
  };

  return (
    <GameLayout>
      <div className="h-full overflow-hidden p-4 md:p-6 flex flex-col">
        <style>{`
          .bevel-border {
            border: 2px solid;
            border-color: #00d9ff40 #00d9ff20 #00d9ff10 #00d9ff30;
            box-shadow: 
              inset 2px 2px 4px rgba(0, 217, 255, 0.1),
              inset -2px -2px 4px rgba(0, 0, 0, 0.5),
              0 0 20px rgba(0, 217, 255, 0.1);
          }
          
          .panel-glow {
            box-shadow: 
              0 0 30px rgba(0, 217, 255, 0.15),
              inset 0 0 30px rgba(0, 217, 255, 0.05);
          }

          .scan-line {
            position: relative;
            overflow: hidden;
          }

          .scan-line::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            height: 2px;
            background: linear-gradient(90deg, transparent, rgba(0, 217, 255, 0.5), transparent);
            animation: scan 3s linear infinite;
          }

          @keyframes scan {
            0% { transform: translateY(0); }
            100% { transform: translateY(500px); }
          }

          .corner-accent::before,
          .corner-accent::after {
            content: '';
            position: absolute;
            width: 12px;
            height: 12px;
            border: 2px solid #00d9ff;
          }

          .corner-accent::before {
            top: -2px;
            left: -2px;
            border-right: none;
            border-bottom: none;
          }

          .corner-accent::after {
            bottom: -2px;
            right: -2px;
            border-left: none;
            border-top: none;
          }
        `}</style>

        {/* Main Grid Layout */}
        <div className="grid grid-cols-12 gap-3 md:gap-4 flex-1 auto-rows-fr">
          
          {/* Top Left - Large Primary Display */}
          <div className="col-span-12 md:col-span-7 row-span-2 bevel-border bg-black/40 backdrop-blur-sm panel-glow scan-line corner-accent relative">
            <div className="absolute top-3 left-3 text-[#00d9ff] text-[10px] tracking-[3px] font-mono opacity-60">
              PRIMARY DISPLAY
            </div>
          </div>

          {/* Top Right - Status & Tactical */}
          <div className="col-span-12 md:col-span-5 row-span-2 bevel-border bg-black/40 backdrop-blur-sm panel-glow scan-line corner-accent relative overflow-hidden">
            <div className="absolute top-3 left-3 text-[#00d9ff] text-[10px] tracking-[3px] font-mono opacity-60 z-10">
              SATELLITE IMAGERY
            </div>
            <img 
              src="/satellite-map.jpg" 
              alt="Tactical Map" 
              className="absolute inset-0 w-full h-full object-cover opacity-70"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/50"></div>
          </div>

          {/* Middle Full Width - Command Actions */}
          <div className="col-span-12 bevel-border bg-black/40 backdrop-blur-sm panel-glow scan-line corner-accent relative">
            <div className="absolute top-3 left-3 text-[#00d9ff] text-[10px] tracking-[3px] font-mono opacity-60">
              COMMAND ACTIONS
            </div>
          </div>

          {/* Extra Small Panel - Auxiliary */}
          <div className="col-span-12 md:col-span-3 bevel-border bg-black/40 backdrop-blur-sm panel-glow corner-accent relative">
            <div className="absolute top-3 left-3 text-[#00d9ff] text-[10px] tracking-[3px] font-mono opacity-60">
              AUX
            </div>
          </div>

          {/* Wide Bottom - Situation Room */}
          <div className="col-span-12 md:col-span-9 bevel-border bg-black/40 backdrop-blur-sm panel-glow scan-line corner-accent relative">
            <div className="absolute top-3 left-3 text-[#00d9ff] text-[10px] tracking-[3px] font-mono opacity-60">
              SITUATION ROOM
            </div>
          </div>

        </div>
      </div>
    </GameLayout>
  );
}
