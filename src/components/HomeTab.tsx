import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, Trophy, Battery, Bell } from 'lucide-react';
import { GameState, getLeague, LEAGUES } from '../lib/useGameState';
import { soundService } from '../lib/sounds';

interface HomeTabProps {
  state: GameState;
  cps: number;
  handleTap: () => number;
}

const FAKE_FEED = [
  "CryptoKing earned 500 coins",
  "DogeLover tapped 1,000 times",
  "Sarah_007 upgraded Auto Bot",
  "AlexTheGreat joined Telegram",
  "NovaTapper reached Gold League!"
];

export default function HomeTab({ state, handleTap, cps }: HomeTabProps) {
  const [pops, setPops] = useState<{ id: number; x: number; y: number; val: number }[]>([]);
  const [feedMessage, setFeedMessage] = useState(FAKE_FEED[0]);
  
  useEffect(() => {
    const interval = setInterval(() => {
      setFeedMessage(FAKE_FEED[Math.floor(Math.random() * FAKE_FEED.length)]);
    }, 4000);
    return () => clearInterval(interval);
  }, []);
  
  const nextLeague = LEAGUES.find(l => l.threshold > state.totalEarned);
  const targetLeagueThreshold = nextLeague ? nextLeague.threshold : state.totalEarned;
  const currentLeague = getLeague(state.totalEarned);
  const progress = targetLeagueThreshold > state.totalEarned ? Math.min((state.totalEarned / targetLeagueThreshold) * 100, 100) : 100;
  const energyProgress = Math.min((state.energy / state.maxEnergy) * 100, 100);

  const onTouchClick = (e: React.MouseEvent | React.TouchEvent) => {
    if (state.energy <= 0) return;
    
    let clientX = 0;
    let clientY = 0;
    
    if ('touches' in e) {
      const rect = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
      clientX = e.touches[0].clientX - rect.left;
      clientY = e.touches[0].clientY - rect.top;
    } else {
      const rect = (e.currentTarget.parentElement as HTMLElement).getBoundingClientRect();
      clientX = (e as React.MouseEvent).clientX - rect.left;
      clientY = (e as React.MouseEvent).clientY - rect.top;
    }

    const val = handleTap();
    if (val <= 0) return;

    soundService.play('tap');

    const id = Date.now() + Math.random();
    setPops(prev => [...prev.slice(-15), { id, x: clientX, y: clientY, val }]);
    
    setTimeout(() => {
      setPops(prev => prev.filter(p => p.id !== id));
    }, 1000);
  };

  return (
    <div className="flex flex-col items-center h-full w-full pt-6 pb-24 px-4 overflow-hidden relative">
      
      {/* Live Feed Ticker */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={feedMessage}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          className="absolute top-2 left-1/2 -translate-x-1/2 bg-black/40 border border-gray-800/50 backdrop-blur-md px-4 py-1.5 rounded-full flex items-center space-x-2 text-[10px] text-gray-300 w-max z-50 pointer-events-none"
        >
          <Bell size={10} className="text-amber-500" />
          <span>{feedMessage}</span>
        </motion.div>
      </AnimatePresence>

      {/* Top Stats */}
      <div className="w-full flex justify-between items-center glass-panel rounded-2xl p-3 mb-6 mt-4">
        <div className="flex flex-col">
          <span className="text-xs text-amber-500/70 font-semibold uppercase tracking-wider">{currentLeague.name}</span>
          <span className="text-sm font-medium text-white">{Math.floor(state.totalEarned).toLocaleString()} {nextLeague ? `/ ${nextLeague.threshold.toLocaleString()}` : ''}</span>
        </div>
        <div className="w-32 h-2 bg-gray-800 rounded-full overflow-hidden mx-2">
          <motion.div 
            className="h-full bg-gradient-to-r from-amber-600 to-amber-400"
            animate={{ width: `${progress}%` }}
            transition={{ ease: "easeOut" }}
          />
        </div>
        <div className="flex items-center space-x-1 text-amber-400">
          <Trophy size={16} />
        </div>
      </div>

      {/* Main Balance Display */}
      <div className="flex flex-col items-center mb-6 w-full">
        <span className="text-gray-400 text-sm tracking-widest uppercase mb-1">Balance</span>
        <motion.div 
          key={state.coins}
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.1 }}
          className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 to-amber-500 drop-shadow-[0_2px_2px_rgba(0,0,0,0.8)] font-mono"
        >
          {Math.floor(state.coins).toLocaleString()}
        </motion.div>
        
        <div className="mt-4 flex w-full justify-between max-w-xs space-x-2">
          <div className="flex-1 glass-panel p-2 rounded-xl flex items-center justify-center space-x-2">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
             <span className="text-xs font-bold text-gray-300">+{cps}/sec</span>
          </div>
          {state.multiplier > 1 && (
            <div className="flex-1 glass-panel p-2 rounded-xl flex items-center justify-center space-x-2 bg-purple-900/30 border border-purple-500/30">
               <span className="text-xs font-bold text-purple-400 px-2">{state.multiplier}x BOOST</span>
            </div>
          )}
        </div>
      </div>

      {/* Tap Target */}
      <div className="flex-1 flex items-center justify-center relative w-full pointer-events-none mt-4">
        
        {/* Glowing Background */}
        <div className="absolute w-64 h-64 bg-amber-500/20 rounded-full blur-[60px] animate-pulse" />
        
        {/* Floating Pops */}
        <AnimatePresence>
          {pops.map(pop => (
            <motion.div
              key={pop.id}
              initial={{ opacity: 1, top: pop.y - 20, left: pop.x - 20, scale: 0.5 }}
              animate={{ opacity: 0, top: pop.y - 120, scale: 1.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="absolute text-3xl font-black text-yellow-300 pointer-events-none z-50 drop-shadow-lg"
            >
              +{pop.val}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* The Coin */}
        <motion.div 
          className={`relative z-10 w-64 h-64 sm:w-80 sm:h-80 rounded-full flex items-center justify-center cursor-pointer pointer-events-auto ${state.energy <= 0 ? 'opacity-50 grayscale' : ''}`}
          whileTap={state.energy > 0 ? { scale: 0.92 } : undefined}
          onClick={onTouchClick}
          style={state.energy > 0 ? {
            background: 'radial-gradient(circle at 30% 30%, #fde047, #b45309)',
            boxShadow: 'inset 0 0 20px rgba(255,255,255,0.5), 0 10px 30px rgba(217, 119, 6, 0.6), 0 0 0 8px rgba(251, 191, 36, 0.2)'
          } : {
            background: 'linear-gradient(to bottom right, #4b5563, #1f2937)',
            boxShadow: 'inset 0 0 10px rgba(0,0,0,0.5)'
          }}
        >
          {/* Inner details of coin */}
          <div className={`w-48 h-48 rounded-full border-4 flex items-center justify-center flex-col 
            ${state.energy > 0 ? 'border-amber-600/30 shadow-[inset_0_4px_15px_rgba(0,0,0,0.3)]' : 'border-gray-600'}
          `}>
             {state.energy > 0 ? (
                <>
                  <Zap size={64} className="text-amber-100 drop-shadow-[0_0_8px_rgba(255,255,255,0.8)]" fill="currentColor" />
                  <span className="text-amber-100 font-bold tracking-widest mt-2 drop-shadow-md">NOVA</span>
                </>
             ) : (
                <Battery size={48} className="text-red-500 animate-pulse" />
             )}
          </div>
        </motion.div>
      </div>
      
      {/* Energy System */}
      <div className="w-full mt-8 max-w-xs">
          <div className="flex justify-between items-center mb-2">
            <span className="text-xs font-bold text-gray-400 flex items-center">
              <Zap size={12} className="mr-1 text-yellow-500" /> ENERGY
            </span>
            <span className="text-xs font-bold text-white font-mono">{Math.floor(state.energy)} / {state.maxEnergy}</span>
          </div>
          <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden border border-gray-700">
            <motion.div 
              className={`h-full ${energyProgress > 30 ? 'bg-gradient-to-r from-yellow-500 to-amber-500' : 'bg-red-500'} relative`}
              animate={{ width: `${energyProgress}%` }}
              transition={{ ease: "linear" }}
            >
               {/* Shine effect inside energy bar */}
               <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white/30 to-transparent" />
            </motion.div>
          </div>
      </div>

    </div>
  );
}
