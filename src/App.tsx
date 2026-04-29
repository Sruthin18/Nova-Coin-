import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import WebApp from '@twa-dev/sdk';
import { useGameState } from './lib/useGameState';
import { soundService } from './lib/sounds';

import HomeTab from './components/HomeTab';
import MineTab from './components/MineTab';
import EarnTab from './components/EarnTab';
import WalletTab from './components/WalletTab';
import LeaderboardTab from './components/LeaderboardTab';
import ProfileTab from './components/ProfileTab';
import BottomNav from './components/BottomNav';

export default function App() {
  const { state, cps, updateState, addCoins, buyRig, handleTap, resetState, offlineEarnings, claimOfflineEarnings } = useGameState();
  const [activeTab, setActiveTab] = useState('home');
  const [showSplash, setShowSplash] = useState(true);

  // Splash screen timeout
  useEffect(() => {
    const timer = setTimeout(() => setShowSplash(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Ad network initialization
  useEffect(() => {
    const initAds = () => {
      if (typeof window !== 'undefined' && (window as any).show_10939879) {
        try {
          (window as any).show_10939879({
            type: 'inApp',
            inAppSettings: {
              frequency: 2,
              capping: 0.1,
              interval: 30,
              timeout: 5,
              everyPage: false
            }
          });
        } catch (e) {
          console.error('Failed to init interstitial ad:', e);
        }
      }
    };
    
    // Slight delay to ensure script has loaded
    setTimeout(initAds, 1000);
  }, []);

  // Telegram User & Referral logic
  useEffect(() => {
    if (typeof WebApp !== 'undefined') {
      try {
        WebApp.ready();
        WebApp.expand();
        
        const updates: any = {};
        
        // Sync Telegram User Info
        if (WebApp.initDataUnsafe?.user) {
          const user = WebApp.initDataUnsafe.user;
          const telegramId = String(user.id);
          if (state.telegramId !== telegramId) {
            updates.telegramId = telegramId;
            // Provide a better referral code based on Telegram ID
            if (!state.telegramId) {
               updates.referralCode = `TG${telegramId.substring(0, 8)}`;
            }
          }
          if (user.username && state.telegramUsername !== user.username) updates.telegramUsername = user.username;
        }

        // Deal with start_param (Referral joining)
        if (WebApp.initDataUnsafe?.start_param && !state.joinedViaReferral) {
           // Provide standard new player bonus if they joined via link
           updates.joinedViaReferral = true;
           addCoins(25000); // Intro joining bonus
        }

        if (Object.keys(updates).length > 0) {
          updateState(updates);
        }
      } catch(e) {}
    }
  }, [state.joinedViaReferral, state.telegramId]);

  // Sound sync
  useEffect(() => {
    soundService.setEnabled(state.soundEnabled);
  }, [state.soundEnabled]);

  if (showSplash) {
    return (
      <div className="w-full h-screen bg-black flex flex-col items-center justify-center p-4">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="w-32 h-32 rounded-full border-4 border-amber-500/30 flex items-center justify-center mb-6 shadow-[0_0_50px_rgba(245,158,11,0.2)] relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-amber-500/20 blur-[20px] animate-pulse" />
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400 relative z-10"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
        </motion.div>
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-3xl font-black tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-amber-500"
        >
          Nova Coin
        </motion.h1>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-black text-white flex flex-col font-sans overflow-hidden relative selection:bg-amber-500/30">
      
      {/* Top Safe Area Spacing */}
      <div className="h-[env(safe-area-inset-top,0px)] bg-black/40 backdrop-blur-md sticky top-0 z-50 w-full" />

      {/* Dynamic Background Atmosphere */}
      <div className="absolute top-0 left-0 w-full h-[50vh] pointer-events-none opacity-30 mix-blend-screen z-0">
         <div className="absolute -top-[100px] -left-[100px] w-[300px] h-[300px] bg-amber-600/30 rounded-full blur-[80px]" />
         <div className="absolute -top-[50px] -right-[100px] w-[250px] h-[250px] bg-purple-600/20 rounded-full blur-[80px]" />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-hidden relative z-10 w-full h-full max-w-2xl mx-auto flex flex-col border-x border-gray-900/50">
        <div className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            {activeTab === 'home' && (
               <motion.div key="home" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-y-auto scrollbar-hide">
                 <HomeTab state={state} handleTap={handleTap} cps={cps} />
               </motion.div>
            )}
            {activeTab === 'mine' && (
               <motion.div key="mine" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-y-auto scrollbar-hide">
                 <MineTab state={state} cps={cps} buyRig={buyRig} />
               </motion.div>
            )}
            {activeTab === 'earn' && (
               <motion.div key="earn" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-y-auto scrollbar-hide">
                 <EarnTab state={state} updateState={updateState} addCoins={addCoins} />
               </motion.div>
            )}
            {activeTab === 'wallet' && (
               <motion.div key="wallet" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-y-auto scrollbar-hide">
                 <WalletTab state={state} updateState={updateState} />
               </motion.div>
            )}
            {activeTab === 'leaderboard' && (
               <motion.div key="leaderboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-y-auto scrollbar-hide">
                 <LeaderboardTab state={state} updateState={updateState} />
               </motion.div>
            )}
            {activeTab === 'profile' && (
               <motion.div key="profile" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 overflow-y-auto scrollbar-hide">
                 <ProfileTab state={state} updateState={updateState} resetState={resetState} addCoins={addCoins} />
               </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Offline Earnings Modal */}
      <AnimatePresence>
        {offlineEarnings > 0 && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-gray-900 border border-amber-500/30 p-8 rounded-3xl w-full max-w-sm text-center relative overflow-hidden"
            >
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-500/20 via-gray-900 to-gray-900 pointer-events-none" />
              
              <div className="relative z-10 w-20 h-20 mx-auto bg-amber-500/20 rounded-full flex items-center justify-center border-2 border-amber-500 mb-6 shadow-[0_0_30px_rgba(245,158,11,0.4)]">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-amber-400"><path d="M12 2v20"></path><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
              </div>
              
              <h2 className="text-2xl font-black text-white mb-2 tracking-wide uppercase">Welcome Back!</h2>
              <p className="text-gray-400 text-sm mb-6">Your data centers mined coins while you were away.</p>
              
              <div className="bg-black/50 p-4 rounded-2xl mb-8 border border-gray-800">
                <p className="text-xs text-amber-500/80 font-bold tracking-widest uppercase mb-1">Mined Offline</p>
                <p className="font-mono text-4xl text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 to-amber-500 font-bold drop-shadow-md">
                  +{Math.floor(offlineEarnings).toLocaleString()}
                </p>
              </div>

              <button 
                onClick={() => {
                  soundService.play('claim');
                  claimOfflineEarnings();
                }}
                className="w-full py-4 rounded-full font-bold text-black bg-gradient-to-r from-amber-400 to-amber-600 hover:from-amber-300 hover:to-amber-500 transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] active:scale-95"
              >
                Claim Coins
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
