import React, { useState, useEffect } from 'react';
import { Settings, Share2, Copy, Flame, User, Bell, Volume2, HardDrive, RefreshCw, Users, Check } from 'lucide-react';
import WebApp from '@twa-dev/sdk';
import { GameState } from '../lib/useGameState';
import { soundService } from '../lib/sounds';

interface ProfileTabProps {
  state: GameState;
  updateState: (updates: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
  resetState: () => void;
  addCoins: (amount: number) => void;
}

export default function ProfileTab({ state, updateState, resetState, addCoins }: ProfileTabProps) {
  const [copied, setCopied] = useState(false);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (typeof WebApp !== 'undefined' && WebApp.initDataUnsafe?.user?.photo_url) {
        setPhotoUrl(WebApp.initDataUnsafe.user.photo_url);
    }
  }, []);

  const copyReferral = () => {
    navigator.clipboard.writeText(`https://novacoin.app/invite?ref=${state.referralCode}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset ALL progress? This cannot be undone.")) {
      resetState();
    }
  };

  return (
    <div className="flex flex-col h-full w-full pb-24 px-4 overflow-y-auto w-full pt-6 space-y-8 pb-safe relative">
      
      {/* Header Profile Info */}
      <div className="flex flex-col items-center">
        <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-amber-500 to-amber-200 p-1 mb-4">
          <div className="w-full h-full bg-gray-900 rounded-full flex items-center justify-center border-4 border-gray-950 overflow-hidden">
             {photoUrl ? (
                 <img src={photoUrl} alt="Profile" className="w-full h-full object-cover" />
             ) : (
                 <User size={40} className="text-amber-500" />
             )}
          </div>
        </div>
        <h2 className="text-2xl font-bold text-white">
          {state.telegramUsername ? `@${state.telegramUsername}` : `Player_${state.referralCode}`}
        </h2>
        {state.telegramId && (
          <span className="text-[10px] text-blue-400 font-bold tracking-widest uppercase mt-1">Telegram Connected</span>
        )}
        <div className="flex items-center mt-2 space-x-2 text-amber-500 bg-amber-500/10 px-3 py-1 rounded-full">
          <Flame size={16} />
          <span className="text-sm font-bold">{state.streak} Day Streak</span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="glass-panel p-4 rounded-2xl flex flex-col items-center text-center">
          <span className="text-xs text-gray-500 uppercase font-semibold mb-1">Total Taps</span>
          <span className="text-xl font-bold text-white">{state.taps.toLocaleString()}</span>
        </div>
        <div className="glass-panel p-4 rounded-2xl flex flex-col items-center text-center">
          <span className="text-xs text-gray-500 uppercase font-semibold mb-1">Lifetime Earned</span>
          <span className="text-xl font-bold text-white">{Math.floor(state.totalEarned).toLocaleString()}</span>
        </div>
      </div>

      {/* Referral System */}
      <div>
        <h3 className="text-sm font-semibold tracking-widest uppercase text-gray-500 mb-3 flex items-center">
          <Users size={16} className="mr-2" /> Invite Friends
        </h3>
        <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-amber-500/10 rounded-full blur-[20px]" />
          <p className="text-sm text-gray-300 mb-4 relative z-10">Invite friends and get <strong className="text-amber-400">1,000 Coins</strong> and <strong className="text-amber-400">10% commission</strong> on their earnings!</p>
          
          <div className="flex justify-between items-center bg-black/40 p-3 rounded-xl mb-4 border border-gray-800/50">
            <div className="text-center w-1/2 border-r border-gray-800/50">
              <span className="block text-[10px] text-gray-500 uppercase font-bold tracking-widest">Friends</span>
              <span className="block text-lg font-bold text-white">{state.referralsCount}</span>
            </div>
            <div className="text-center w-1/2">
              <span className="block text-[10px] text-gray-500 uppercase font-bold tracking-widest">Commission</span>
              <span className="block text-lg font-bold text-amber-500">+{Math.floor(state.totalReferralEarnings).toLocaleString()}</span>
            </div>
          </div>
          
          <div className="flex items-center space-x-2 relative z-10">
            <div className="flex-1 bg-black/50 p-3 rounded-xl border border-gray-800 text-center font-mono text-amber-500 font-medium tracking-wider">
              {state.referralCode}
            </div>
            <button 
              onClick={copyReferral}
              className="p-3 bg-white text-black rounded-xl hover:bg-gray-200 transition-colors flex items-center justify-center"
            >
              {copied ? <Check size={20} className="text-green-600" /> : <Copy size={20} />}
            </button>
            <button 
               onClick={() => {
                 const botUsername = 'novacoinlatest_bot'; // Replace with actual bot
                 const inviteUrl = `https://t.me/${botUsername}/app?startapp=${state.referralCode}`; // Proper telegram app link depending on how it's set up, using /app helps sometimes, or just the bot url
                 const text = `Join Nova Coin and earn with me!`;
                 const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(inviteUrl)}&text=${encodeURIComponent(text)}`;
                 
                 try {
                     if (typeof WebApp !== 'undefined' && WebApp.initDataUnsafe?.user) {
                         WebApp.openTelegramLink(shareUrl);
                     } else {
                         window.open(shareUrl, '_blank');
                     }
                 } catch (e) {
                     window.open(shareUrl, '_blank');
                 }
               }}
              className="p-3 bg-amber-500 text-black rounded-xl hover:bg-amber-400 transition-colors flex items-center justify-center">
              <Share2 size={20} />
            </button>
          </div>
        </div>
      </div>

      {/* Settings */}
      <div>
        <h3 className="text-sm font-semibold tracking-widest uppercase text-gray-500 mb-3 flex items-center">
          <Settings size={16} className="mr-2" /> Settings
        </h3>
        
        <div className="glass-panel rounded-2xl overflow-hidden divide-y divide-gray-800/50">
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3 text-gray-300">
              <Volume2 size={20} />
              <span className="font-medium">Sound Effects</span>
            </div>
            <button 
              onClick={() => {
                soundService.play('click');
                updateState({ soundEnabled: !state.soundEnabled });
              }}
              className={`w-12 h-6 rounded-full transition-colors relative flex items-center p-1 ${state.soundEnabled ? 'bg-amber-500' : 'bg-gray-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${state.soundEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>
          
          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3 text-gray-300">
              <Bell size={20} />
              <span className="font-medium">Haptic Feedback</span>
            </div>
            <button 
              onClick={() => {
                soundService.play('click');
                updateState({ vibrationEnabled: !state.vibrationEnabled });
              }}
              className={`w-12 h-6 rounded-full transition-colors relative flex items-center p-1 ${state.vibrationEnabled ? 'bg-amber-500' : 'bg-gray-700'}`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-transform ${state.vibrationEnabled ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
          </div>

          <div className="p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3 text-red-400">
              <RefreshCw size={20} />
              <span className="font-medium">Reset Progress</span>
            </div>
            <button 
              onClick={handleReset}
              className="text-xs px-3 py-1 border border-red-500/30 text-red-400 font-bold rounded-lg hover:bg-red-500/10"
            >
              RESET
            </button>
          </div>
        </div>
      </div>
      
      <div className="text-center pb-8 pt-4">
        <p className="text-xs text-gray-600 font-mono tracking-widest uppercase">Nova Coin v1.0.0</p>
      </div>

    </div>
  );
}
// Need to import Check, Users
