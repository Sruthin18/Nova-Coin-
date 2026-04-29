import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Medal, Crown } from 'lucide-react';
import { GameState, getLeague, LEAGUES } from '../lib/useGameState';

interface LeaderboardTabProps {
  state: GameState;
  updateState: (updates: Partial<GameState>) => void;
}

export default function LeaderboardTab({ state, updateState }: LeaderboardTabProps) {
  const [leaderboard, setLeaderboard] = useState([
    { rank: 1, name: 'CryptoKing', coins: 9845000 },
    { rank: 2, name: 'NovaTapper', coins: 8201000 },
    { rank: 3, name: 'Satoshi_007', coins: 7100500 },
    { rank: 4, name: 'EarnMaster', coins: 5543000 },
    { rank: 5, name: 'DogeLover', coins: 4120000 },
    { rank: 6, name: 'AlexTheGreat', coins: 3804000 },
  ]);

  // Simulate real-time movement
  useEffect(() => {
    const interval = setInterval(() => {
      setLeaderboard(prev => prev.map(u => ({
        ...u,
        coins: u.coins + Math.floor(Math.random() * 5000)
      })));
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown size={24} className="text-yellow-400" />;
    if (rank === 2) return <Medal size={24} className="text-gray-300" />;
    if (rank === 3) return <Medal size={24} className="text-amber-600" />;
    return <span className="text-gray-500 font-bold w-6 text-center">{rank}</span>;
  };

  const currentLeague = getLeague(state.totalEarned);

  // Determine user rank based on coins vs leaderboard
  const userRank = leaderboard.filter(u => u.coins > state.coins).length + 1;

  return (
    <div className="flex flex-col h-full w-full pb-24 px-4 overflow-y-auto w-full pt-6 space-y-6 pb-safe">
      
      {/* Header */}
      <div className="text-center space-y-2 mb-4">
        <div className="inline-flex p-4 bg-amber-500/20 rounded-full text-amber-500 mb-2">
          <Trophy size={40} />
        </div>
        <h2 className="text-3xl font-black text-white">Wall of Fame</h2>
        <p className="text-amber-500/80 text-sm font-semibold uppercase tracking-widest">Global Top Players</p>
      </div>

      {/* Weekly Airdrop Banner */}
      <div className="bg-gradient-to-r from-purple-900 to-indigo-900 p-[1px] rounded-2xl animate-pulse">
        <div className="bg-gray-950 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
            <span className="text-xs font-bold text-purple-400 uppercase tracking-widest mb-1">Weekly Reward</span>
            <p className="text-sm font-bold text-white mb-2">Top 1 gets 100 $NOVA</p>
            <div className="bg-purple-500/20 px-3 py-1 rounded-full border border-purple-500/50 flex space-x-2">
                <span className="text-xs font-mono text-purple-300">Resets in: 2d 14h 32m</span>
            </div>
        </div>
      </div>

      {/* Current User Rank Card */}
      <div className="bg-gradient-to-r from-amber-600 to-amber-900 p-[1px] rounded-2xl">
        <div className="bg-gray-950 p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
             <div className="w-10 h-10 rounded-full bg-gray-800 flex items-center justify-center border-2 border-amber-500">
               <span className="text-sm font-bold text-white">YOU</span>
             </div>
             <div>
               <p className="font-bold text-white">Your Rank</p>
               <p className="text-xs text-amber-500">{currentLeague.name} League</p>
             </div>
          </div>
          <div className="text-right">
             <p className="font-black text-white">#{userRank < 7 ? userRank : '5,492'}</p>
             <p className="text-xs text-gray-400">{Math.floor(state.coins).toLocaleString()} coins</p>
          </div>
        </div>
      </div>

      {/* Leaderboard List */}
      <div className="glass-panel rounded-3xl overflow-hidden mt-4">
        <div className="p-4 bg-black/40 border-b border-gray-800/50 flex justify-between">
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Top Tappers</h3>
          <span className="text-xs text-green-400 font-bold flex items-center"><span className="w-2 h-2 rounded-full bg-green-500 mr-1 animate-pulse"></span>LIVE</span>
        </div>
        <div className="flex flex-col">
          {leaderboard.sort((a,b) => b.coins - a.coins).map((user, idx) => (
            <motion.div 
              layout
              key={user.name} 
              className={`flex items-center justify-between p-4 border-b border-gray-800/30 ${idx < 3 ? 'bg-amber-900/10' : ''}`}
            >
              <div className="flex items-center space-x-4 min-w-[120px] overflow-hidden">
                <div className="w-8 flex justify-center shrink-0">
                  {getRankIcon(idx + 1)}
                </div>
                <div className="overflow-hidden">
                   <p className={`font-bold truncate ${idx < 3 ? 'text-white' : 'text-gray-300'}`}>{user.name}</p>
                   <p className="text-xs text-gray-500">{getLeague(user.coins).name} League</p>
                </div>
              </div>
              <div className="font-mono text-sm text-yellow-500 font-medium">
                {user.coins.toLocaleString()}
              </div>
            </motion.div>
          ))}
          <div className="p-4 text-center text-sm text-gray-600">
            Keep tapping to climb the leaderboard!
          </div>
        </div>
      </div>

    </div>
  );
}
