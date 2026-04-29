import React from 'react';
import { motion } from 'motion/react';
import { Cpu, Server, Database, Box, ArrowUpCircle, Brain, Globe, Zap, Smartphone, Laptop, Monitor } from 'lucide-react';
import { GameState, MINING_RIGS, calculateUpgradeCost } from '../lib/useGameState';
import { soundService } from '../lib/sounds';

interface MineTabProps {
  state: GameState;
  cps: number;
  buyRig: (id: string) => void;
}

export default function MineTab({ state, cps, buyRig }: MineTabProps) {
  const getIcon = (iconStr: string) => {
    switch (iconStr) {
      case 'Cpu': return <Cpu />;
      case 'Box': return <Box />;
      case 'Server': return <Server />;
      case 'Database': return <Database />;
      case 'Brain': return <Brain />;
      case 'Globe': return <Globe />;
      case 'Zap': return <Zap />;
      case 'Smartphone': return <Smartphone />;
      case 'Laptop': return <Laptop />;
      case 'Monitor': return <Monitor />;
      default: return <Cpu />;
    }
  };

  return (
    <div className="flex flex-col h-full w-full pb-24 px-4 overflow-y-auto w-full pt-6 space-y-6 pb-safe relative">
      <div className="flex flex-col space-y-4">
         <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-200 to-amber-500">Data Center</h2>
         
         <div className="grid grid-cols-2 gap-3">
           <div className="glass-panel p-4 rounded-2xl flex flex-col items-center justify-center text-center">
             <p className="text-xs text-gray-500 font-semibold tracking-widest uppercase mb-1">Profit / Sec</p>
             <p className="text-2xl font-black text-amber-500 font-mono">+{cps.toLocaleString()}</p>
           </div>
           <div className="glass-panel p-4 rounded-2xl flex flex-col items-center justify-center text-center">
             <p className="text-xs text-gray-500 font-semibold tracking-widest uppercase mb-1">Available</p>
             <p className="text-xl font-bold text-white font-mono">{Math.floor(state.coins).toLocaleString()}</p>
           </div>
         </div>
      </div>

      <div className="pt-2">
        <h3 className="text-sm font-semibold tracking-widest uppercase text-gray-500 mb-4 flex items-center">
          <ArrowUpCircle size={16} className="mr-2" /> Purchase Upgrades
        </h3>

        <div className="space-y-3">
          {MINING_RIGS.map(rig => {
            const currentLevel = state.rigLevels[rig.id] || 0;
            const cost = calculateUpgradeCost(rig.baseCost, currentLevel);
            const canAfford = state.coins >= cost;

            return (
              <div key={rig.id} className="glass-panel p-4 rounded-2xl flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-inner ${currentLevel > 0 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' : 'bg-gray-800 text-gray-500'}`}>
                    {getIcon(rig.icon)}
                  </div>
                  <div>
                    <h4 className="font-bold text-white flex items-center">
                      {rig.name} 
                      {currentLevel > 0 && <span className="ml-2 text-xs bg-amber-500 text-black px-1.5 rounded-sm font-bold">Lv {currentLevel}</span>}
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5">+{rig.baseCPS} CPS</p>
                    <p className="text-xs text-gray-500 mt-0.5">Yields +{rig.baseCPS * (currentLevel + 1)} at next level</p>
                  </div>
                </div>
                
                <button 
                  onClick={() => {
                    const currentLevel = state.rigLevels[rig.id] || 0;
                    const cost = calculateUpgradeCost(rig.baseCost, currentLevel);
                    if (state.coins >= cost) {
                      soundService.play('upgrade');
                    }
                    buyRig(rig.id);
                  }}
                  disabled={!canAfford}
                  className={`flex flex-col items-center justify-center px-4 py-3 rounded-xl transition-all min-w-[100px] ${canAfford ? 'bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-[0_0_10px_rgba(245,158,11,0.3)] active:scale-95' : 'bg-gray-800/80 text-gray-500'}`}
                >
                  <span className="text-[10px] font-bold uppercase tracking-wider mb-0.5">{canAfford ? 'Upgrade' : 'Cost'}</span>
                  <span className="text-xs font-mono font-bold">{cost.toLocaleString()}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
