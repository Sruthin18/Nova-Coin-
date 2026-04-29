import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Wallet, ArrowDownCircle, RefreshCw, Send, ShieldCheck, Twitter, MessageCircle, CheckCircle, Sparkles } from 'lucide-react';
import { GameState } from '../lib/useGameState';
import { TonConnectButton, useTonWallet, useTonConnectUI } from '@tonconnect/ui-react';
import WebApp from '@twa-dev/sdk';

interface WalletTabProps {
  state: GameState;
  updateState: (updates: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => void;
}

export default function WalletTab({ state, updateState }: WalletTabProps) {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const wallet = useTonWallet();
  const [tonConnectUI] = useTonConnectUI();
  
  // Conversion: 1,000,000 coins = 0.5 NOVA
  const conversionRate = 2000000;
  
  useEffect(() => {
    // Sync Telegram user if running inside TWA
    if (WebApp.initDataUnsafe.user) {
      updateState({
        telegramId: WebApp.initDataUnsafe.user.id.toString(),
        telegramUsername: WebApp.initDataUnsafe.user.username,
      });
      WebApp.ready();
    }
  }, [updateState]);

  useEffect(() => {
    // Sync wallet connection to state
    if (wallet && wallet.account.address !== state.walletAddress) {
      updateState(prev => ({ 
        walletAddress: wallet.account.address,
        tasks: { ...prev.tasks, connect_wallet: true }
      }));
    } else if (!wallet && state.walletAddress !== null) {
      updateState({ walletAddress: null });
    }
  }, [wallet, state.walletAddress, updateState]);

  const handleConvert = () => {
    if (state.coins >= 2000000) {
      const novatTokensToMint = Number((state.coins / conversionRate).toFixed(4));
      
      updateState(prev => ({
        coins: 0,
        novaTokens: (prev.novaTokens || 0) + novatTokensToMint
      }));
      setActiveModal('convert_success');
    }
  };

  const isConnected = !!wallet;

  return (
    <div className="flex flex-col h-full w-full pb-24 px-4 overflow-y-auto pt-6 space-y-6 relative pb-safe">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-3 bg-blue-500/20 rounded-xl text-blue-500">
            <Wallet size={28} />
          </div>
          <div>
             <h2 className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-300 to-blue-600">Web3 Wallet</h2>
             <p className="text-gray-400 text-xs">TON Ecosystem Integration</p>
          </div>
        </div>
        <TonConnectButton />
      </div>

      {/* Telegram Banner */}
      {!state.telegramId && (
         <div className="glass-panel p-4 rounded-2xl flex items-center justify-between border-blue-500/30 border bg-blue-950/20">
           <div className="flex items-center space-x-3">
             <MessageCircle className="text-blue-400" />
             <div>
               <p className="text-sm text-white font-bold">Launch via Telegram</p>
               <p className="text-xs text-gray-400">Sync account & earn more</p>
             </div>
           </div>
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
             }}
             className="px-4 py-2 bg-blue-500 text-white rounded-full text-xs font-bold shadow-lg shadow-blue-500/30"
           >
             Open TWA
           </button>
         </div>
      )}

      {/* Airdrop Banner */}
      <div className="bg-gradient-to-r from-purple-900 to-blue-900 p-[1px] rounded-2xl flex-shrink-0">
        <div className="bg-gray-950 p-4 rounded-2xl flex flex-col relative overflow-hidden">
           <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-[40px] -mr-10 -mt-10 pointer-events-none" />
           <div className="relative z-10 flex items-center space-x-2 mb-3">
             <ShieldCheck size={16} className="text-purple-400" />
             <span className="text-xs font-bold text-purple-400 uppercase tracking-widest">Airdrop Phase 1</span>
           </div>
           
           <p className="text-sm text-gray-300 mb-4 relative z-10">Complete the requirements below to qualify for the upcoming $NOVA token airdrop.</p>
           
           <div className="space-y-3 relative z-10 w-full">
             <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center ${state.walletAddress ? 'bg-green-500/20 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
                    {state.walletAddress ? <CheckCircle size={16} /> : <Wallet size={16} />}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Connect TON Wallet</h4>
                    <p className="text-[10px] text-gray-400">Link your Web3 wallet</p>
                  </div>
                </div>
                {state.walletAddress ? (
                  <span className="text-xs font-bold text-green-400">Done</span>
                ) : (
                  <span className="text-xs font-bold text-gray-500">Pending</span>
                )}
             </div>

              <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                <div className="flex items-center space-x-3">
                  <div className={`w-8 h-8 flex-shrink-0 rounded-full flex items-center justify-center ${(state.novaTokens || 0) >= 0.5 ? 'bg-green-500/20 text-green-400' : 'bg-gray-800 text-gray-500'}`}>
                    {(state.novaTokens || 0) >= 0.5 ? <CheckCircle size={16} /> : <Sparkles size={16} />}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Hold 0.5 $NOVA</h4>
                    <p className="text-[10px] text-gray-400">Mint tokens from in-game coins</p>
                  </div>
                </div>
                {(state.novaTokens || 0) >= 0.5 ? (
                  <span className="text-xs font-bold text-green-400">Done</span>
                ) : (
                  <span className="text-xs font-bold text-gray-500">{(state.novaTokens || 0)}/0.5</span>
                )}
             </div>
           </div>

           <div className="mt-4 pt-4 border-t border-white/10 relative z-10">
              {state.walletAddress && (state.novaTokens || 0) >= 0.5 ? (
                 <div className="flex items-center justify-center space-x-2 text-green-400 py-1">
                   <ShieldCheck size={20} />
                   <span className="font-bold text-sm">You are eligible for the airdrop!</span>
                 </div>
              ) : (
                 <div className="text-center text-xs text-gray-500 py-1">
                   Complete all steps to become eligible.
                 </div>
              )}
           </div>
        </div>
      </div>

      {/* Balances Dashboard */}
      <div className="grid grid-cols-2 gap-3">
         <div className="glass-panel p-4 rounded-2xl flex flex-col items-center justify-center text-center">
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">In-Game Coins</p>
            <p className="text-lg font-black text-amber-500 drop-shadow-md">{Math.floor(state.coins).toLocaleString()}</p>
         </div>
         <div className="glass-panel p-4 rounded-2xl flex flex-col items-center justify-center text-center border-amber-500/20 border">
            <p className="text-[10px] text-amber-500/80 font-bold uppercase tracking-widest mb-1">$NOVA Tokens</p>
            <p className="text-xl font-black text-white">{state.novaTokens?.toLocaleString() || 0}</p>
         </div>
      </div>

      {/* Wallet Status Area */}
      <div className="glass-panel p-5 rounded-3xl relative overflow-hidden">
        {isConnected ? (
           <div className="flex flex-col space-y-4">
             <div className="flex items-center justify-between">
               <span className="text-xs text-gray-400 uppercase tracking-widest font-bold">Connected Wallet</span>
               <span className="text-xs text-green-400 font-mono bg-green-900/30 px-2 py-1 rounded-md border border-green-500/30 flex items-center">
                 <div className="w-1.5 h-1.5 rounded-full bg-green-400 mr-2 animate-pulse" /> Active
               </span>
             </div>
             <div className="font-mono text-sm text-white break-all bg-black/40 p-3 rounded-xl border border-gray-800">
               {wallet.account.address.substring(0, 10)}...{wallet.account.address.substring(Math.max(0, wallet.account.address.length - 10))}
             </div>
             
             {/* Fake TON Balance */}
             <div className="flex justify-between items-center mt-2">
               <span className="text-gray-400 text-sm flex items-center"><Wallet size={16} className="mr-2"/> TON Balance</span>
               <span className="text-white font-bold font-mono">~ 1.25 TON</span>
             </div>
           </div>
        ) : (
           <div className="text-center py-4">
             <Wallet size={48} className="mx-auto text-gray-600 mb-4" />
             <p className="text-white font-bold mb-1">No Wallet Connected</p>
             <p className="text-xs text-gray-400 mb-4">Connect your TON wallet to withdraw and view balances.</p>
           </div>
        )}
      </div>

      {/* Conversion Section */}
      <div>
        <h3 className="text-xs font-bold tracking-widest uppercase text-gray-500 mb-3 ml-1 flex items-center">
          <RefreshCw size={14} className="mr-2" /> Token Generation Event
        </h3>
        <div className="glass-panel p-5 rounded-2xl flex flex-col space-y-4 shadow-[0_0_20px_rgba(245,158,11,0.05)] border border-amber-500/10">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-400">Rate</span>
            <span className="text-sm text-white font-bold bg-black/50 px-3 py-1 rounded-full">1,000,000 Coins = 0.5 $NOVA</span>
          </div>
          
          <button 
             onClick={() => setActiveModal('convert')}
             disabled={state.coins < 2000000}
             className="w-full py-4 rounded-xl font-black text-black bg-gradient-to-r from-amber-400 to-yellow-500 active:scale-95 transition-all shadow-[0_0_15px_rgba(245,158,11,0.3)] disabled:opacity-50 disabled:shadow-none"
          >
             Convert to $NOVA
          </button>
        </div>
      </div>

      {/* Withdraw Section */}
      <div className="opacity-80">
        <h3 className="text-xs font-bold tracking-widest uppercase text-gray-600 mb-3 ml-1 flex items-center">
          <Send size={14} className="mr-2" /> Withdraw To Wallet
        </h3>
        <div className="glass-panel p-5 rounded-2xl flex flex-col items-center justify-center border-dashed border-2 border-gray-700/50 py-8">
           <Send size={32} className="text-gray-600 mb-3" />
           <p className="text-sm font-bold text-gray-400">Withdrawals Locked</p>
           <p className="text-xs text-gray-500 text-center mt-2 max-w-[200px]">Token withdrawals will open after the public listing. Keep accumulating $NOVA!</p>
        </div>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {activeModal === 'convert' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setActiveModal(null)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-gray-900 border border-amber-500/30 p-6 rounded-3xl w-full max-w-sm"
              onClick={e => e.stopPropagation()}
            >
              <h3 className="text-xl font-black text-center text-white mb-2">Mint $NOVA</h3>
              <p className="text-center text-gray-400 text-sm mb-6">Convert your tapped coins to future airdrop allocation.</p>
              
              <div className="bg-black/50 p-4 rounded-xl mb-6">
                <div className="flex justify-between items-center mb-4">
                  <span className="text-gray-500 text-xs uppercase font-bold tracking-widest">You Pay</span>
                  <span className="text-amber-500 font-bold">{Math.floor(state.coins).toLocaleString()} Coins</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-500 text-xs uppercase font-bold tracking-widest">You Receive</span>
                  <span className="text-white font-black text-xl">+{Number((state.coins / conversionRate).toFixed(4))} $NOVA</span>
                </div>
              </div>

              <div className="flex space-x-3">
                 <button onClick={() => setActiveModal(null)} className="flex-1 py-3 rounded-full font-bold text-gray-400 bg-gray-800">Cancel</button>
                 <button onClick={handleConvert} className="flex-1 py-3 rounded-full font-bold text-black bg-gradient-to-r from-amber-400 to-yellow-500 shadow-[0_0_15px_rgba(245,158,11,0.3)]">Confirm</button>
              </div>
            </motion.div>
          </motion.div>
        )}

        {activeModal === 'convert_success' && (
           <motion.div 
           initial={{ opacity: 0 }}
           animate={{ opacity: 1 }}
           exit={{ opacity: 0 }}
           className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
           onClick={() => setActiveModal(null)}
         >
           <motion.div 
             initial={{ scale: 0.5, rotate: -10 }}
             animate={{ scale: 1, rotate: 0 }}
             exit={{ scale: 0.8, opacity: 0 }}
             className="text-center"
           >
             <div className="w-24 h-24 mx-auto bg-green-500/20 text-green-400 rounded-full flex items-center justify-center mb-6 shadow-[0_0_50px_rgba(34,197,94,0.3)] border-2 border-green-500">
                <ShieldCheck size={48} />
             </div>
             <h2 className="text-3xl font-black text-white mb-2">Tokens Minted!</h2>
             <p className="text-gray-400 mb-8 max-w-[200px] mx-auto">Your $NOVA balance has been updated securely.</p>
             <button onClick={() => setActiveModal(null)} className="px-8 py-3 bg-white text-black font-bold outline-none rounded-full active:scale-95 transition-all">Done</button>
           </motion.div>
         </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
