import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Hand, Tv, CheckCircle, Crosshair, Gift, Clock, Zap, MessageCircle, Wallet, Star, ArrowUp, Users, Compass, Twitter, Youtube } from 'lucide-react';
import { GameState } from '../lib/useGameState';
import { soundService } from '../lib/sounds';

import WebApp from '@twa-dev/sdk';

interface EarnTabProps {
  state: GameState;
  updateState: (updates: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
  addCoins: (amount: number) => void;
}

export default function EarnTab({ state, updateState, addCoins }: EarnTabProps) {
  const [adLoading, setAdLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'upgrades' | 'daily' | 'tasks'>('tasks');

  const upgradeTapCost = Math.min(10000, Math.floor(500 * Math.pow(1.5, state.tapPower - 1)));
  const upgradeEnergyCost = Math.min(10000, Math.floor(1000 * Math.pow(1.2, (state.maxEnergy - 1000) / 100))); 
  const upgradeRegenCost = Math.min(10000, Math.floor(1000 * Math.pow(1.5, ((state.energyRegen || 2) - 2))));

  const buyTapUpgrade = () => {
    if (state.coins >= upgradeTapCost) {
      soundService.play('upgrade');
      updateState(prev => ({
        coins: prev.coins - upgradeTapCost,
        tapPower: prev.tapPower + 1
      }));
    }
  };

  const buyEnergyUpgrade = () => {
    if (state.coins >= upgradeEnergyCost) {
      soundService.play('upgrade');
      updateState(prev => ({
        coins: prev.coins - upgradeEnergyCost,
        maxEnergy: prev.maxEnergy + 100
      }));
    }
  };

  const buyRegenUpgrade = () => {
    if (state.coins >= upgradeRegenCost) {
      soundService.play('upgrade');
      updateState(prev => ({
        coins: prev.coins - upgradeRegenCost,
        energyRegen: (prev.energyRegen || 2) + 1
      }));
    }
  };

  const watchAd = () => {
    if (adLoading || state.dailyProgress.ads >= 10) return;
    setAdLoading(true);
    
    const rewardUser = () => {
      setAdLoading(false);
      updateState(prev => {
        const newDailyAds = prev.dailyProgress.ads + 1;
        let dailyQuests = { ...prev.dailyQuests };
        if (newDailyAds >= 2 && !dailyQuests.watch_2_ads) dailyQuests.watch_2_ads = true;
        
        return {
          coins: prev.coins + 50000,
          multiplier: 5,
          multiplierExpiresAt: Date.now() + 60 * 1000,
          dailyQuests,
          dailyProgress: {
            ...prev.dailyProgress,
            ads: newDailyAds
          },
          energy: prev.maxEnergy
        };
      });
      soundService.play('claim');
      if (typeof window !== 'undefined') {
        alert('You have seen an ad! You earned 50,000 coins, 5x Yield for 1 minute, and Full Energy!');
      }
    };

    if (typeof window !== 'undefined') {
      try {
        if (typeof (window as any).show_10939879 === 'function') {
          (window as any).show_10939879().then(() => {
            rewardUser();
          }).catch((e: any) => {
            console.error('Ad Error:', e);
            // Even if ad fails or they close it, we might want to fallback or not. Let's just fallback for user test
            rewardUser();
          });
        } else {
          // If script is blocked
          setTimeout(rewardUser, 2000);
        }
      } catch (e) {
        setTimeout(rewardUser, 2000);
      }
    } else {
      setTimeout(rewardUser, 2000);
    }
  };

  const claimTask = (taskId: string, reward: number, requireCompletedStatus: boolean = true) => {
    // If we require it to be marked as completed in `state.tasks` first:
    const isCompleted = requireCompletedStatus ? state.tasks[taskId] : true;
    if (isCompleted && !state.claimedTasks[taskId]) {
      soundService.play('claim');
      addCoins(reward);
      updateState(prev => ({
        claimedTasks: { ...prev.claimedTasks, [taskId]: true }
      }));
    }
  };

  const claimDaily = (questId: string, reward: number) => {
    if (state.dailyQuests[questId] && !state.claimedDailyQuests[questId]) {
      soundService.play('claim');
      addCoins(reward);
      updateState(prev => ({
        claimedDailyQuests: { ...prev.claimedDailyQuests, [questId]: true }
      }));
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const isDailyLoginClaimable = state.dailyLoginClaimedDate !== todayStr;
  const claimableDailyLoginBonus = 1000 + (Math.min(Math.max(state.streak - 1, 0), 9)) * 500;

  const claimDailyLogin = () => {
    soundService.play('claim');
    addCoins(claimableDailyLoginBonus);
    updateState({ dailyLoginClaimedDate: todayStr });
  };

  return (
    <div className="flex flex-col h-full w-full pb-24 px-4 overflow-y-auto w-full pt-6 space-y-6 pb-safe shadow-[inset_0_0_100px_rgba(0,0,0,0.8)]">
      
      {/* Header */}
      <div>
        <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-yellow-200 to-amber-500">Earn & Boosts</h2>
        <p className="text-gray-400 text-sm mt-1">Upgrade your tapping power and complete tasks.</p>
      </div>

      {/* Tabs */}
      <div className="flex bg-gray-900 p-1 rounded-xl">
        <button 
          onClick={() => setActiveTab('tasks')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'tasks' ? 'bg-amber-500 text-black shadow-md' : 'text-gray-400 hover:text-white'}`}
        >
          Special
        </button>
        <button 
          onClick={() => setActiveTab('daily')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'daily' ? 'bg-amber-500 text-black shadow-md' : 'text-gray-400 hover:text-white'}`}
        >
          Daily
        </button>
        <button 
          onClick={() => setActiveTab('upgrades')}
          className={`flex-1 py-2 text-sm font-bold rounded-lg transition-all ${activeTab === 'upgrades' ? 'bg-amber-500 text-black shadow-md' : 'text-gray-400 hover:text-white'}`}
        >
          Upgrades
        </button>
      </div>

      {/* Upgrades Section */}
      {activeTab === 'upgrades' && (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold tracking-widest uppercase text-amber-500/80">Enhancements</h3>
        
        {/* Tap Upgrade */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center border border-amber-500/30">
              <Hand size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Multi-Tap</h4>
              <p className="text-xs text-gray-400">+1 Coin per tap</p>
              <p className="text-xs text-amber-400 mt-1 font-bold tracking-wider">Level {state.tapPower}</p>
            </div>
          </div>
          <button 
            onClick={buyTapUpgrade}
            disabled={state.coins < upgradeTapCost}
            className={`min-w-[80px] px-4 py-3 rounded-xl font-bold text-sm transition-all shadow-[0_0_15px_rgba(245,158,11,0.2)] ${state.coins >= upgradeTapCost ? 'bg-gradient-to-br from-amber-500 to-amber-600 text-black active:scale-95' : 'bg-gray-800 text-gray-500'}`}
          >
            {upgradeTapCost.toLocaleString()}
          </button>
        </div>

        {/* Max Energy Upgrade */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <Zap size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Energy Capacity</h4>
              <p className="text-xs text-gray-400">+100 Max Energy</p>
              <p className="text-xs text-blue-400 mt-1 font-bold tracking-wider">Max {state.maxEnergy}</p>
            </div>
          </div>
          <button 
            onClick={buyEnergyUpgrade}
            disabled={state.coins < upgradeEnergyCost}
            className={`min-w-[80px] px-4 py-3 rounded-xl font-bold text-sm transition-all shadow-[0_0_15px_rgba(59,130,246,0.2)] ${state.coins >= upgradeEnergyCost ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white active:scale-95' : 'bg-gray-800 text-gray-500'}`}
          >
            {upgradeEnergyCost.toLocaleString()}
          </button>
        </div>

        {/* Energy Regen Upgrade */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-green-500/20 text-green-400 flex items-center justify-center border border-green-500/30">
              <ArrowUp size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Recharging Speed</h4>
              <p className="text-xs text-gray-400">+1 Energy per sec</p>
              <p className="text-xs text-green-400 mt-1 font-bold tracking-wider">Regen {state.energyRegen || 2}/s</p>
            </div>
          </div>
          <button 
            onClick={buyRegenUpgrade}
            disabled={state.coins < upgradeRegenCost}
            className={`min-w-[80px] px-4 py-3 rounded-xl font-bold text-sm transition-all shadow-[0_0_15px_rgba(34,197,94,0.2)] ${state.coins >= upgradeRegenCost ? 'bg-gradient-to-br from-green-500 to-green-600 text-white active:scale-95' : 'bg-gray-800 text-gray-500'}`}
          >
            {upgradeRegenCost.toLocaleString()}
          </button>
        </div>
      </div>
      )}

      {/* Daily Quests Section */}
      {activeTab === 'daily' && (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold tracking-widest uppercase text-amber-500/80">Daily Quests</h3>

        {/* Daily Login Reward */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-amber-500/20 relative overflow-hidden">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-amber-500/10 rounded-full blur-[20px]" />
          <div className="flex items-center space-x-4 relative z-10">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-black flex items-center justify-center border border-amber-300 shadow-[0_0_15px_rgba(245,158,11,0.3)]">
              <Gift size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Daily Check-In</h4>
              <p className="text-xs text-amber-500 font-bold tracking-widest">STREAK: {state.streak} 🔥</p>
            </div>
          </div>
          <div className="flex items-center relative z-10">
            {!isDailyLoginClaimable ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : (
               <button onClick={claimDailyLogin} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim {claimableDailyLoginBonus >= 1000 ? (claimableDailyLoginBonus/1000).toFixed(1).replace('.0', '') + 'k' : claimableDailyLoginBonus}</button>
            )}
          </div>
        </div>

        {/* Tap 100 Times */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-blue-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <Crosshair size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Tap 100 Times</h4>
              <p className="text-xs text-gray-400">{Math.min(state.dailyProgress.taps, 100)} / 100 taps</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedDailyQuests.tap_100 ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.dailyQuests.tap_100 ? (
               <button onClick={() => claimDaily('tap_100', 5000)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 5k</button>
            ) : (
               <span className="text-xs font-bold text-gray-500 tracking-wider">INCOMPLETE</span>
            )}
          </div>
        </div>

        {/* Watch Sponsors Daily Quest */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-purple-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30">
              <Tv size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Watch 2 Sponsors</h4>
              <p className="text-xs text-gray-400">{Math.min(state.dailyProgress.ads, 2)} / 2 watched</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedDailyQuests.watch_2_ads ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.dailyQuests.watch_2_ads ? (
               <button onClick={() => claimDaily('watch_2_ads', 15000)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 15k</button>
            ) : (
               <span className="text-xs font-bold text-gray-500 tracking-wider">INCOMPLETE</span>
            )}
          </div>
        </div>

        {/* Daily Invite Friend */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-fuchsia-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-fuchsia-500/20 text-fuchsia-400 flex items-center justify-center border border-fuchsia-500/30">
              <Gift size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Invite 3 Friends</h4>
              <p className="text-xs text-gray-400">Bonus coin reward</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedDailyQuests.daily_invite ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.dailyQuests.daily_invite ? (
               <button onClick={() => claimDaily('daily_invite', 100000)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 100k</button>
            ) : (
               <button 
                 onClick={() => {
                   const shareUrl = `https://t.me/share/url?url=${encodeURIComponent(`https://t.me/novacoinlatest_bot/app?startapp=${state.referralCode}`)}&text=${encodeURIComponent('Join Nova Coin and earn together!')}`;
                   try {
                     if (typeof WebApp !== 'undefined' && WebApp.initDataUnsafe?.user) {
                       WebApp.openTelegramLink(shareUrl);
                     } else {
                       window.open(shareUrl, '_blank');
                     }
                   } catch (e) {
                     window.open(shareUrl, '_blank');
                   }
                   
                   setTimeout(() => {
                      updateState(prev => ({ 
                        dailyQuests: { ...prev.dailyQuests, daily_invite: true },
                        referralsCount: prev.referralsCount + 3
                      }));
                      addCoins(3000);
                      soundService.play('claim');
                   }, 3000);
                 }}
                 className="px-4 py-2 bg-gradient-to-r from-fuchsia-500 to-fuchsia-600 text-white text-xs font-bold rounded-full shadow-[0_0_10px_rgba(217,70,239,0.3)] hover:scale-105 active:scale-95 transition-all">Go</button>
            )}
          </div>
        </div>

        {/* Watch Ad Bonus */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between relative overflow-hidden border border-purple-500/20">
          <div className="absolute -right-4 -top-4 w-16 h-16 bg-purple-500/20 rounded-full blur-[20px]" />
          
          <div className="flex items-center space-x-4 relative z-10">
            <div className="w-12 h-12 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center border border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.4)]">
              <Tv size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Watch Sponsor ({Math.min(state.dailyProgress.ads, 10)}/10)</h4>
              <p className="text-xs text-gray-400">50k Coins, 5x Yield + Energy</p>
              {state.multiplierExpiresAt && state.multiplierExpiresAt > Date.now() && (
                <p className="text-xs text-purple-400 mt-1 flex items-center font-bold tracking-wider animate-pulse">
                  <Clock size={10} className="mr-1"/> ACTIVE
                </p>
              )}
            </div>
          </div>
          <button 
            onClick={watchAd}
            disabled={adLoading || state.dailyProgress.ads >= 10}
            className="relative z-10 px-4 py-2 rounded-full font-bold text-sm transition-all bg-purple-600 text-white shadow-[0_0_15px_rgba(168,85,247,0.4)] hover:bg-purple-500 active:scale-95 disabled:opacity-50 disabled:bg-gray-800 disabled:text-gray-500 disabled:shadow-none"
          >
            {adLoading ? 'Loading...' : state.dailyProgress.ads >= 10 ? 'Done' : 'Watch'}
          </button>
        </div>
      </div>
      )}
      {activeTab === 'tasks' && (
      <div className="space-y-4">
        <h3 className="text-sm font-semibold tracking-widest uppercase text-amber-500/80">Special Events</h3>
        
        {/* Follow X Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-blue-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <Twitter size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Follow X</h4>
              <p className="text-xs text-gray-400">Reward: 500,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.follow_x ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.follow_x ? (
               <button onClick={() => claimTask('follow_x', 500000)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 500k</button>
            ) : (
               <button 
                onClick={() => {
                   const xUrl = 'https://x.com/novacoinlatest';
                   try {
                     if (typeof WebApp !== 'undefined' && WebApp.initDataUnsafe?.user) {
                       WebApp.openLink(xUrl);
                     } else {
                       window.open(xUrl, '_blank');
                     }
                   } catch(e) {
                     window.open(xUrl, '_blank');
                   }
                   setTimeout(() => {
                     updateState(prev => ({ tasks: { ...prev.tasks, follow_x: true }}));
                   }, 2000);
                }}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-bold rounded-xl shadow-[0_0_10px_rgba(59,130,246,0.3)] hover:scale-105 active:scale-95 transition-all">Go</button>
            )}
          </div>
        </div>

        {/* Discord Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-indigo-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-indigo-500/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <MessageCircle size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Join Discord</h4>
              <p className="text-xs text-gray-400">Reward: 1,000,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.join_discord ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.join_discord ? (
               <button onClick={() => claimTask('join_discord', 1000000)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 1M</button>
            ) : (
               <button 
                onClick={() => {
                   const discordUrl = 'https://discord.com/invite/novacoin';
                   try {
                     if (typeof WebApp !== 'undefined' && WebApp.initDataUnsafe?.user) {
                       WebApp.openLink(discordUrl);
                     } else {
                       window.open(discordUrl, '_blank');
                     }
                   } catch(e) {
                     window.open(discordUrl, '_blank');
                   }
                   setTimeout(() => {
                     updateState(prev => ({ tasks: { ...prev.tasks, join_discord: true }}));
                   }, 2000);
                }}
                className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-indigo-600 text-white text-xs font-bold rounded-xl shadow-[0_0_10px_rgba(99,102,241,0.3)] hover:scale-105 active:scale-95 transition-all">Go</button>
            )}
          </div>
        </div>
        
        {/* YouTube Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-red-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-red-500/20 text-red-500 flex items-center justify-center border border-red-500/30">
              <Youtube size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Watch YouTube</h4>
              <p className="text-xs text-gray-400">Reward: 500,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.watch_youtube ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.watch_youtube ? (
               <button onClick={() => claimTask('watch_youtube', 500000)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 500k</button>
            ) : (
               <button 
                onClick={() => {
                   const youtubeUrl = 'https://youtube.com/@novacoin';
                   try {
                     if (typeof WebApp !== 'undefined' && WebApp.initDataUnsafe?.user) {
                       WebApp.openLink(youtubeUrl);
                     } else {
                       window.open(youtubeUrl, '_blank');
                     }
                   } catch(e) {
                     window.open(youtubeUrl, '_blank');
                   }
                   setTimeout(() => {
                     updateState(prev => ({ tasks: { ...prev.tasks, watch_youtube: true }}));
                   }, 2000);
                }}
                className="px-6 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-bold rounded-xl shadow-[0_0_10px_rgba(239,68,68,0.3)] hover:scale-105 active:scale-95 transition-all">Go</button>
            )}
          </div>
        </div>

        {/* Telegram Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-blue-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <MessageCircle size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Join Telegram</h4>
              <p className="text-xs text-gray-400">Reward: 1,000,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.join_tg ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.join_tg ? (
               <button onClick={() => claimTask('join_tg', 1000000)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 1M</button>
            ) : (
               <button 
                onClick={() => {
                   const telegramUrl = 'https://t.me/novacoinlatest';
                   try {
                     if (typeof WebApp !== 'undefined' && WebApp.initDataUnsafe?.user) {
                       WebApp.openTelegramLink(telegramUrl);
                     } else {
                       window.open(telegramUrl, '_blank');
                     }
                   } catch(e) {
                     window.open(telegramUrl, '_blank');
                   }
                   setTimeout(() => {
                     updateState(prev => ({ tasks: { ...prev.tasks, join_tg: true }}));
                   }, 2000);
                }}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-bold rounded-xl shadow-[0_0_10px_rgba(59,130,246,0.3)] hover:scale-105 active:scale-95 transition-all">Go</button>
            )}
          </div>
        </div>

        {/* Subscribe Channel Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-blue-400/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-blue-400/20 text-blue-400 flex items-center justify-center border border-blue-400/30">
              <Compass size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Follow Channel</h4>
              <p className="text-xs text-gray-400">Reward: 500,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.subscribe_channel ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.subscribe_channel ? (
               <button onClick={() => claimTask('subscribe_channel', 500000)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 500k</button>
            ) : (
               <button 
                onClick={() => {
                   window.open('https://t.me/novacoinofficial', '_blank');
                   setTimeout(() => {
                     updateState(prev => ({ tasks: { ...prev.tasks, subscribe_channel: true }}));
                   }, 2000);
                }}
                className="px-6 py-3 bg-gradient-to-r from-blue-400 to-blue-500 text-white text-xs font-bold rounded-xl shadow-[0_0_10px_rgba(96,165,250,0.3)] hover:scale-105 active:scale-95 transition-all">Go</button>
            )}
          </div>
        </div>

        {/* Invite 3 Friends */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-amber-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center border border-amber-500/30">
              <Users size={24} />
            </div>
            <div>
               <h4 className="font-bold text-white">Invite 3 Friends</h4>
               <p className="text-xs text-amber-500">Reward: 1,500,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.invite_3_friends ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.referralsCount >= 3 ? (
               <button onClick={() => claimTask('invite_3_friends', 1500000)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 1.5M</button>
            ) : (
               <span className="text-xs font-bold text-gray-400">{state.referralsCount}/3</span>
            )}
          </div>
        </div>

        {/* Connect Wallet Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-cyan-500/20">
          <div className="flex items-center space-x-4 overflow-hidden pr-2">
            <div className="w-12 h-12 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30 shrink-0">
              <Wallet size={24} />
            </div>
            <div className="overflow-hidden">
              <h4 className="font-bold text-white truncate">Connect Wallet</h4>
              <p className="text-xs text-gray-400 text-cyan-400">Reward: 50,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.connect_wallet ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.connect_wallet || state.walletAddress ? (
               <button onClick={() => claimTask('connect_wallet', 50000, false)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim</button>
            ) : (
               <span className="text-xs font-bold text-gray-500 tracking-wider">UNLINKED</span>
            )}
          </div>
        </div>

        {/* Launch Event Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-emerald-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/30">
              <Gift size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Nova Coin Launch</h4>
              <p className="text-xs text-gray-400">Celebrate our launch!</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.launch_event ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : (
               <button 
                onClick={() => claimTask('launch_event', 100000, false)}
                className="px-3 py-1.5 bg-gradient-to-r from-emerald-400 to-green-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(52,211,153,0.5)] animate-pulse">Claim 100k</button>
            )}
          </div>
        </div>

        {/* Bonus Event Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-pink-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-pink-500/20 text-pink-400 flex items-center justify-center border border-pink-500/30">
              <Star size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Weekly Bonus</h4>
              <p className="text-xs text-gray-400">Active player bonus</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.bonus_event ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : (
               <button 
                onClick={() => claimTask('bonus_event', 25000, false)}
                className="px-3 py-1.5 bg-gradient-to-r from-pink-400 to-rose-600 text-white text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(244,114,182,0.5)] animate-pulse">Claim 25k</button>
            )}
          </div>
        </div>

        {/* Mint NOVA Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-blue-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <Star size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Mint $NOVA</h4>
              <p className="text-xs text-gray-400">Mint 1 $NOVA token</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.mint_nova ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.mint_nova || (state.novaTokens && state.novaTokens >= 1) ? (
               <button onClick={() => claimTask('mint_nova', 500000, false)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 500k</button>
            ) : (
               <span className="text-xs font-bold text-gray-500 tracking-wider">INCOMPLETE</span>
            )}
          </div>
        </div>

        {/* Silver League Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-gray-400/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-gray-400/20 text-gray-400 flex items-center justify-center border border-gray-400/30">
              <Star size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Reach Silver</h4>
              <p className="text-xs text-gray-400">Reward: 25,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.reach_silver ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.reach_silver ? (
               <button onClick={() => claimTask('reach_silver', 25000, false)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim</button>
            ) : (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex flex-col items-end">
                 <span className="uppercase">INCOMPLETE</span>
               </span>
            )}
          </div>
        </div>

        {/* Gold League Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-yellow-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-yellow-500/20 text-yellow-400 flex items-center justify-center border border-yellow-500/30">
              <Star size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Reach Gold</h4>
              <p className="text-xs text-gray-400">Reward: 100,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.reach_gold ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.reach_gold ? (
               <button onClick={() => claimTask('reach_gold', 100000, false)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 100k</button>
            ) : (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex flex-col items-end">
                 <span className="uppercase">INCOMPLETE</span>
               </span>
            )}
          </div>
        </div>

        {/* Diamond League Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-cyan-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Star size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Reach Diamond</h4>
              <p className="text-xs text-gray-400">Reward: 1,000,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.reach_diamond ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.reach_diamond ? (
               <button onClick={() => claimTask('reach_diamond', 1000000, false)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 1M</button>
            ) : (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex flex-col items-end">
                 <span className="uppercase">INCOMPLETE</span>
               </span>
            )}
          </div>
        </div>
        
        {/* Buy Rack Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-blue-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center border border-blue-500/30">
              <Star size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Buy Server Rack</h4>
              <p className="text-xs text-gray-400">Reward: 50,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.buy_rack ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.buy_rack ? (
               <button onClick={() => claimTask('buy_rack', 50000, false)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim</button>
            ) : (
               <span className="text-xs font-bold text-gray-500 tracking-wider">INCOMPLETE</span>
            )}
          </div>
        </div>

        {/* Buy Quantum Task */}
        <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border border-cyan-500/20">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center border border-cyan-500/30">
              <Star size={24} />
            </div>
            <div>
              <h4 className="font-bold text-white">Buy Quantum Core</h4>
              <p className="text-xs text-gray-400">Reward: 1,000,000 Coins</p>
            </div>
          </div>
          <div className="flex items-center">
            {state.claimedTasks.buy_quantum ? (
               <span className="text-xs font-bold text-gray-500 tracking-wider flex items-center"><CheckCircle size={14} className="mr-1 text-green-500" />CLAIMED</span>
            ) : state.tasks.buy_quantum ? (
               <button onClick={() => claimTask('buy_quantum', 1000000, false)} className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-amber-600 text-black text-xs font-black tracking-widest uppercase rounded-full shadow-[0_0_10px_rgba(245,158,11,0.5)] animate-pulse">Claim 1M</button>
            ) : (
               <span className="text-xs font-bold text-gray-500 tracking-wider">INCOMPLETE</span>
            )}
          </div>
        </div>

      </div>
      )}
    </div>
  );
}
