import React from 'react';
import { Heart, Activity, Target } from 'lucide-react';
import { BossConfig } from '../types';

interface UIOverlayProps {
  score: number;
  playerHp: number;
  maxPlayerHp: number;
  bossHp: number;
  bossMaxHp: number;
  bossConfig: BossConfig;
}

export const UIOverlay: React.FC<UIOverlayProps> = ({ 
  score, playerHp, maxPlayerHp, bossHp, bossMaxHp, bossConfig 
}) => {
  return (
    <div className="absolute top-0 left-0 w-full h-full pointer-events-none p-4 flex flex-col justify-between">
      {/* Top Bar: Boss Health */}
      <div className="w-full flex flex-col items-center gap-2">
        <div className="flex items-center gap-2 bg-black/60 px-4 py-1 rounded-full border border-slate-700 backdrop-blur-sm">
          <Target className="w-4 h-4 text-red-500" />
          <span className="text-red-200 font-bold uppercase tracking-widest text-sm">{bossConfig.name}</span>
        </div>
        <div className="w-full max-w-2xl h-4 bg-slate-800 rounded-full overflow-hidden border border-slate-600 relative">
          <div 
            className="h-full transition-all duration-200 ease-out"
            style={{ 
              width: `${(bossHp / bossMaxHp) * 100}%`,
              backgroundColor: bossConfig.visualColor 
            }}
          />
        </div>
      </div>

      {/* Side: Score */}
      <div className="absolute top-4 left-4 bg-black/60 p-3 rounded-lg border border-slate-700 backdrop-blur-sm">
         <div className="text-slate-400 text-xs uppercase font-bold">Score</div>
         <div className="text-2xl font-mono text-white text-shadow-glow">{score.toLocaleString()}</div>
      </div>

      {/* Bottom Bar: Player Stats */}
      <div className="w-full flex justify-between items-end">
        <div className="flex flex-col gap-1 w-64">
           <div className="flex items-center gap-2 text-cyan-400 mb-1">
             <Heart className="w-5 h-5 fill-current" />
             <span className="font-bold">SYSTEM INTEGRITY</span>
           </div>
           <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-600">
             <div 
               className={`h-full transition-all duration-200 ${playerHp < 30 ? 'bg-red-500 animate-pulse' : 'bg-cyan-500'}`}
               style={{ width: `${(playerHp / maxPlayerHp) * 100}%` }}
             />
           </div>
        </div>
        
        {/* Boss Phase / Info */}
        <div className="bg-black/60 p-3 rounded-lg border border-slate-700 backdrop-blur-sm max-w-xs text-right">
           <div className="flex items-center justify-end gap-2 text-purple-400 mb-1">
             <Activity className="w-4 h-4" />
             <span className="text-xs font-bold uppercase">Active Pattern</span>
           </div>
           <div className="text-sm text-slate-300 italic">
             "{bossConfig.description}"
           </div>
        </div>
      </div>
    </div>
  );
};