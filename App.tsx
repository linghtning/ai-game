import React, { useState } from 'react';
import GameCanvas from './components/GameCanvas';
import { UIOverlay } from './components/UIOverlay';
import { generateBossFromPrompt } from './services/geminiService';
import { BossConfig } from './types';
import { DEFAULT_BOSS_CONFIG } from './constants';
import { Play, Sparkles, Loader2, Skull, Trophy, RotateCcw } from 'lucide-react';

enum GameState {
  MENU,
  LOADING_BOSS,
  PLAYING,
  GAME_OVER,
  VICTORY
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [bossPrompt, setBossPrompt] = useState("");
  const [currentBoss, setCurrentBoss] = useState<BossConfig>(DEFAULT_BOSS_CONFIG);
  
  // HUD State (lifted up for React UI rendering, while Canvas handles 60fps logic)
  const [hudState, setHudState] = useState({
    score: 0,
    playerHp: 100,
    maxPlayerHp: 100,
    bossHp: 1000,
    bossMaxHp: 1000
  });

  const handleStartDefault = () => {
    setCurrentBoss(DEFAULT_BOSS_CONFIG);
    setGameState(GameState.PLAYING);
  };

  const handleGenerateBoss = async () => {
    if (!bossPrompt.trim()) return;
    
    setGameState(GameState.LOADING_BOSS);
    const generatedBoss = await generateBossFromPrompt(bossPrompt);
    setCurrentBoss(generatedBoss);
    setGameState(GameState.PLAYING);
  };

  const handleGameOver = (finalScore: number, win: boolean) => {
    setHudState(prev => ({ ...prev, score: finalScore }));
    setGameState(win ? GameState.VICTORY : GameState.GAME_OVER);
  };

  const handleScoreUpdate = (score: number, hp: number, maxHp: number, bossHp: number, bossMaxHp: number) => {
    setHudState({
        score,
        playerHp: hp,
        maxPlayerHp: maxHp,
        bossHp,
        bossMaxHp
    });
  };

  const resetGame = () => {
    setGameState(GameState.MENU);
  };

  return (
    <div className="w-screen h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="relative w-full max-w-[800px] aspect-[8/9] max-h-screen shadow-2xl rounded-xl overflow-hidden bg-slate-950 border border-slate-800">
        
        {/* Game Layer */}
        <GameCanvas 
          bossConfig={currentBoss} 
          onGameOver={handleGameOver}
          onScoreUpdate={handleScoreUpdate}
          isPlaying={gameState === GameState.PLAYING}
        />

        {/* HUD Layer (Only visible when playing) */}
        {gameState === GameState.PLAYING && (
          <UIOverlay 
            score={hudState.score}
            playerHp={hudState.playerHp}
            maxPlayerHp={hudState.maxPlayerHp}
            bossHp={hudState.bossHp}
            bossMaxHp={hudState.bossMaxHp}
            bossConfig={currentBoss}
          />
        )}

        {/* Menu Layer */}
        {gameState === GameState.MENU && (
          <div className="absolute inset-0 bg-slate-900/95 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center z-50">
             <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 mb-2 filter drop-shadow-lg">
               AI DANMAKU
             </h1>
             <p className="text-slate-400 mb-8 max-w-md">
               Dodge infinite patterns. Challenge the AI.
             </p>

             <div className="w-full max-w-md space-y-6">
                <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 hover:border-cyan-500/50 transition-colors">
                  <h2 className="text-xl font-bold text-white mb-4 flex items-center justify-center gap-2">
                    <Sparkles className="w-5 h-5 text-purple-400" />
                    Design Your Boss
                  </h2>
                  <textarea
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-slate-200 text-sm focus:ring-2 focus:ring-purple-500 focus:outline-none resize-none mb-4"
                    rows={3}
                    placeholder="E.g., A chaotic lightning god with ultra-fast yellow sparks..."
                    value={bossPrompt}
                    onChange={(e) => setBossPrompt(e.target.value)}
                  />
                  <button 
                    onClick={handleGenerateBoss}
                    disabled={!bossPrompt}
                    className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-purple-500/20"
                  >
                    <Sparkles className="w-4 h-4" />
                    Generate & Fight
                  </button>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-slate-700"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-slate-900/95 px-2 text-slate-500">Or Play Classic</span>
                  </div>
                </div>

                <button 
                  onClick={handleStartDefault}
                  className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all"
                >
                  <Play className="w-4 h-4" />
                  Quick Play (Training)
                </button>
             </div>
          </div>
        )}

        {/* Loading Screen */}
        {gameState === GameState.LOADING_BOSS && (
          <div className="absolute inset-0 bg-slate-900/90 backdrop-blur-sm flex flex-col items-center justify-center z-50">
            <Loader2 className="w-16 h-16 text-purple-500 animate-spin mb-4" />
            <h2 className="text-2xl font-bold text-white">Consulting Gemini AI...</h2>
            <p className="text-slate-400 mt-2">Designing bullet patterns specifically for your demise.</p>
          </div>
        )}

        {/* Game Over Screen */}
        {gameState === GameState.GAME_OVER && (
          <div className="absolute inset-0 bg-red-950/90 backdrop-blur-md flex flex-col items-center justify-center z-50 animate-in fade-in duration-500">
            <Skull className="w-24 h-24 text-red-500 mb-6 animate-bounce" />
            <h2 className="text-5xl font-black text-white mb-2 tracking-tighter">DEFEATED</h2>
            <p className="text-red-200 text-lg mb-8">Score: {hudState.score.toLocaleString()}</p>
            <button 
              onClick={resetGame}
              className="bg-red-600 hover:bg-red-500 text-white font-bold py-3 px-8 rounded-full flex items-center gap-2 shadow-xl hover:scale-105 transition-transform"
            >
              <RotateCcw className="w-5 h-5" />
              Try Again
            </button>
          </div>
        )}

        {/* Victory Screen */}
        {gameState === GameState.VICTORY && (
          <div className="absolute inset-0 bg-yellow-950/90 backdrop-blur-md flex flex-col items-center justify-center z-50 animate-in fade-in duration-500">
            <Trophy className="w-24 h-24 text-yellow-400 mb-6 animate-pulse" />
            <h2 className="text-5xl font-black text-white mb-2 tracking-tighter">VICTORY</h2>
            <p className="text-yellow-200 text-lg mb-8">Score: {hudState.score.toLocaleString()}</p>
            <button 
              onClick={resetGame}
              className="bg-yellow-600 hover:bg-yellow-500 text-white font-bold py-3 px-8 rounded-full flex items-center gap-2 shadow-xl hover:scale-105 transition-transform"
            >
              <RotateCcw className="w-5 h-5" />
              Main Menu
            </button>
          </div>
        )}
      </div>
    </div>
  );
}