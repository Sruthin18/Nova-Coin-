import React from 'react';
import { Home, Zap, Wallet, Trophy, User, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { soundService } from '../lib/sounds';

interface BottomNavProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export default function BottomNav({ activeTab, setActiveTab }: BottomNavProps) {
  const navItems = [
    { id: 'home', icon: <Home size={22} />, label: 'Tap' },
    { id: 'mine', icon: <Zap size={22} />, label: 'Mine' },
    { id: 'earn', icon: <CheckCircle size={22} />, label: 'Tasks' },
    { id: 'leaderboard', icon: <Trophy size={22} />, label: 'Rank' },
    { id: 'wallet', icon: <Wallet size={22} />, label: 'Wallet' },
    { id: 'profile', icon: <User size={22} />, label: 'Profile' },
  ];

  return (
    <div className="absolute bottom-0 left-0 w-full bg-gray-950/80 backdrop-blur-xl border-t border-gray-800/60 pb-safe z-50">
      <div className="flex justify-around items-center h-16 sm:h-20 px-2 max-w-2xl mx-auto">
        {navItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                soundService.play('click');
                setActiveTab(item.id);
              }}
              className={`relative flex flex-col items-center justify-center w-full h-full space-y-1 transition-colors ${
                isActive ? 'text-amber-400' : 'text-gray-500 hover:text-gray-400'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute inset-0 bg-gradient-to-t from-amber-500/10 to-transparent flex"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <div className={`relative z-10 ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]' : ''} transition-all duration-300`}>
                {item.icon}
              </div>
              <span className={`text-[10px] font-medium tracking-wide z-10 ${isActive ? 'font-bold' : ''}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
