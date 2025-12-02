import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useLocation } from 'wouter';

interface Phase1Props {
  onContinue?: () => void;
  turn?: number;
  phase?: number;
  params?: any;
}

export default function Phase1CommandLink({ onContinue, turn = 1, phase = 1, params }: Phase1Props) {
  const [, setLocation] = useLocation();
  
  const handleContinue = () => {
    if (onContinue) {
      onContinue();
    } else {
      // Default behavior: go back to home
      setLocation('/');
    }
  };
  
  // Mock briefing message - will come from Botpress later
  const briefingMessage = {
    subject: "IRAN HOSTAGE CRISIS - IMMEDIATE ACTION REQUIRED",
    content: `Every decision you make in the coming hours will be scrutinized by allies and adversaries alike. The world is watching to see if American resolve matches American rhetoric.

Your advisors are standing by. The National Security Council awaits your orders.

END TRANSMISSION`
  };

  return (
    <div className="min-h-screen bg-gray-950 text-cyan-400">
      {/* Header */}
      <div className="border-b border-cyan-500/30 bg-gray-900/50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-cyan-500/20 flex items-center justify-center">
              <span className="text-2xl">🏛️</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-cyan-400">WHITE HOUSE COMMAND</h1>
              <p className="text-xs text-cyan-500/60">CLASSIFIED - TOP SECRET CLEARANCE REQUIRED</p>
            </div>
          </div>
          <div className="flex items-center gap-8">
            <div className="text-right">
              <p className="text-xs text-cyan-500/60">TURN</p>
              <p className="text-2xl font-bold text-cyan-400">{turn}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-cyan-500/60">PHASE</p>
              <p className="text-2xl font-bold text-cyan-400">{phase}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-cyan-500/60">PHASE NAME</p>
              <p className="text-sm font-bold text-cyan-400">COMMAND LINK</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - 4 Quadrant Layout */}
      <div className="grid grid-cols-2 gap-4 p-4 h-[calc(100vh-80px)]">
        {/* Top Left: Command Link Message */}
        <div className="col-span-1 row-span-1 flex items-center justify-center">
          <div className="w-full max-w-2xl border-4 border-red-500 bg-gray-900/90 p-8 rounded-lg">
            <h2 className="text-3xl font-bold text-red-500 text-center mb-6">
              ACTION REQUIRED
            </h2>
            
            <div className="space-y-4 text-gray-300 font-mono text-sm">
              <p className="text-cyan-400 font-bold">{briefingMessage.subject}</p>
              
              <div className="whitespace-pre-wrap leading-relaxed">
                {briefingMessage.content}
              </div>
            </div>

            <Button
              onClick={handleContinue}
              className="w-full mt-8 bg-red-600 hover:bg-red-700 text-white font-bold py-4 text-lg border-2 border-red-400"
            >
              CONTINUE TRANSMISSION →
            </Button>
          </div>
        </div>

        {/* Top Right: World Map */}
        <div className="col-span-1 row-span-1 border-2 border-cyan-500/30 bg-gray-900/50 rounded-lg p-4">
          <h3 className="text-cyan-400 font-bold mb-4 text-center">CRISIS ZONE</h3>
          <div className="w-full h-full flex items-center justify-center">
            {/* Placeholder for world map - will add actual map later */}
            <div className="text-center text-cyan-500/50">
              <p className="text-6xl mb-4">🗺️</p>
              <p className="font-mono">WORLD MAP</p>
              <p className="text-sm">Crisis Zone: Middle East</p>
              <p className="text-xs mt-2">Threat Level: CRITICAL</p>
            </div>
          </div>
        </div>

        {/* Bottom Left: Historical Images */}
        <div className="col-span-1 row-span-1 grid grid-cols-2 gap-4">
          <div className="border-2 border-cyan-500/30 bg-gray-900/50 rounded-lg p-2 flex items-center justify-center">
            <div className="text-center text-cyan-500/50">
              <p className="text-4xl mb-2">📷</p>
              <p className="text-xs font-mono">HISTORICAL IMAGE 1</p>
            </div>
          </div>
          <div className="border-2 border-cyan-500/30 bg-gray-900/50 rounded-lg p-2 flex items-center justify-center">
            <div className="text-center text-cyan-500/50">
              <p className="text-4xl mb-2">📷</p>
              <p className="text-xs font-mono">HISTORICAL IMAGE 2</p>
            </div>
          </div>
        </div>

        {/* Bottom Right: Video Player */}
        <div className="col-span-1 row-span-1 border-2 border-cyan-500/30 bg-gray-900/50 rounded-lg p-4 flex items-center justify-center">
          <div className="text-center text-cyan-500/50">
            <p className="text-6xl mb-4">▶️</p>
            <p className="font-mono">VIDEO BRIEFING</p>
            <p className="text-sm mt-2">Duration: 10:02</p>
          </div>
        </div>
      </div>
    </div>
  );
}
