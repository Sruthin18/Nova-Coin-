import { useState, useEffect } from 'react';

export const MINING_RIGS = [
  { id: 'usb', name: 'USB Miner', baseCost: 10, baseCPS: 0.05, icon: 'Zap' },
  { id: 'mouse', name: 'Clicky Mouse', baseCost: 50, baseCPS: 0.1, icon: 'Box' },
  { id: 'keyboard', name: 'Mechanical KB', baseCost: 200, baseCPS: 0.5, icon: 'Box' },
  { id: 'phone', name: 'Old Phone', baseCost: 500, baseCPS: 1, icon: 'Smartphone' },
  { id: 'tablet', name: 'Crypto Tablet', baseCost: 1500, baseCPS: 3, icon: 'Smartphone' },
  { id: 'laptop', name: 'Rusty Laptop', baseCost: 4000, baseCPS: 8, icon: 'Laptop' },
  { id: 'pc', name: 'Desktop PC', baseCost: 10000, baseCPS: 20, icon: 'Monitor' },
  { id: 'gpu', name: 'Basic GPU', baseCost: 25000, baseCPS: 55, icon: 'Cpu' },
  { id: 'gpu_pro', name: 'Pro GPU', baseCost: 60000, baseCPS: 140, icon: 'Cpu' },
  { id: 'mining_rig', name: 'Mining Rig', baseCost: 150000, baseCPS: 350, icon: 'Server' },
  { id: 'asic', name: 'ASIC Miner', baseCost: 400000, baseCPS: 1000, icon: 'Box' },
  { id: 'asic_rack', name: 'ASIC Rack', baseCost: 1000000, baseCPS: 2800, icon: 'Server' },
  { id: 'server', name: 'Enterprise Server', baseCost: 2500000, baseCPS: 7500, icon: 'Server' },
  { id: 'cluster', name: 'Server Cluster', baseCost: 6000000, baseCPS: 20000, icon: 'Database' },
  { id: 'data_center', name: 'Data Center', baseCost: 15000000, baseCPS: 55000, icon: 'Database' },
  { id: 'supercomputer', name: 'Supercomputer', baseCost: 40000000, baseCPS: 150000, icon: 'Database' },
  { id: 'quantum_core', name: 'Quantum Core', baseCost: 100000000, baseCPS: 400000, icon: 'Brain' },
  { id: 'quantum_net', name: 'Quantum Network', baseCost: 250000000, baseCPS: 1100000, icon: 'Brain' },
  { id: 'ai', name: 'AI Node Cluster', baseCost: 600000000, baseCPS: 2800000, icon: 'Brain' },
  { id: 'sentient_ai', name: 'Sentient AI', baseCost: 1500000000, baseCPS: 7500000, icon: 'Globe' },
  { id: 'moon_base', name: 'Lunar Server', baseCost: 5000000000, baseCPS: 26000000, icon: 'Globe' },
  { id: 'mars_colony', name: 'Mars Crypto Base', baseCost: 15000000000, baseCPS: 80000000, icon: 'Globe' },
  { id: 'dyson', name: 'Dyson Sphere', baseCost: 50000000000, baseCPS: 280000000, icon: 'Globe' },
  { id: 'galaxy_net', name: 'Galactic Net', baseCost: 150000000000, baseCPS: 900000000, icon: 'Globe' },
  { id: 'universe_sim', name: 'Universe Sim', baseCost: 500000000000, baseCPS: 3200000000, icon: 'Globe' }
];

export const LEAGUES = [
  { name: 'Bronze', threshold: 0 },
  { name: 'Silver', threshold: 10000 },
  { name: 'Gold', threshold: 100000 },
  { name: 'Platinum', threshold: 1000000 },
  { name: 'Diamond', threshold: 10000000 },
  { name: 'Master', threshold: 100000000 },
  { name: 'Grandmaster', threshold: 1000000000 }
];

export function getLeague(totalEarned: number) {
  for (let i = LEAGUES.length - 1; i >= 0; i--) {
    if (totalEarned >= LEAGUES[i].threshold) {
      return LEAGUES[i];
    }
  }
  return LEAGUES[0];
}

export interface GameState {
  coins: number;
  totalEarned: number;
  taps: number;
  tapPower: number;
  energy: number;
  maxEnergy: number;
  energyRegen: number;
  rigLevels: Record<string, number>;
  multiplier: number;
  multiplierExpiresAt: number | null;
  lastLoginDate: string | null;
  streak: number;
  dailyLoginClaimedDate: string | null;
  lastSaved: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  referralCode: string;
  referralsCount: number;
  totalReferralEarnings: number;
  joinedViaReferral: boolean;
  tasks: Record<string, boolean>; // One-time tasks
  claimedTasks: Record<string, boolean>;
  dailyQuests: Record<string, boolean>; // Daily reset quests
  claimedDailyQuests: Record<string, boolean>;
  dailyProgress: {
    taps: number;
    ads: number;
  };
  walletAddress: string | null;
  telegramId: string | null;
  telegramUsername: string | null;
  novaTokens: number;
  airdropEligible: boolean;
}

const DEFAULT_STATE: GameState = {
  coins: 0,
  totalEarned: 0,
  taps: 0,
  tapPower: 1,
  energy: 1000,
  maxEnergy: 1000,
  energyRegen: 2,
  rigLevels: {},
  multiplier: 1,
  multiplierExpiresAt: null,
  lastLoginDate: null,
  streak: 0,
  dailyLoginClaimedDate: null,
  lastSaved: Date.now(),
  soundEnabled: true,
  vibrationEnabled: true,
  referralCode: Math.random().toString(36).substring(2, 10).toUpperCase(),
  referralsCount: 0,
  totalReferralEarnings: 0,
  joinedViaReferral: false,
  tasks: {
    'reach_silver': false,
    'reach_gold': false,
    'reach_diamond': false,
    'buy_rack': false,
    'buy_quantum': false,
    'launch_event': false,
    'bonus_event': false,
    'join_tg': false,
    'join_discord': false,
    'watch_youtube': false,
    'invite_3_friends': false,
    'subscribe_channel': false,
    'connect_wallet': false,
    'mint_nova': false,
    'follow_x': false,
  },
  claimedTasks: {},
  dailyQuests: {
    'tap_100': false,
    'watch_2_ads': false,
    'daily_invite': false,
  },
  claimedDailyQuests: {},
  dailyProgress: {
    taps: 0,
    ads: 0,
  },
  walletAddress: null,
  telegramId: null,
  telegramUsername: null,
  novaTokens: 0,
  airdropEligible: false,
};

const STORAGE_KEY = 'nova_coin_state_v1';

export function calculateCPS(rigLevels: Record<string, number>) {
  return MINING_RIGS.reduce((total, rig) => {
    return total + (rigLevels[rig.id] || 0) * rig.baseCPS;
  }, 0);
}

export function calculateUpgradeCost(baseCost: number, level: number) {
  return Math.floor(baseCost * Math.pow(1.15, level || 0));
}

export function useGameState() {
  const [state, setState] = useState<GameState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try { 
        const parsed = JSON.parse(saved);
        return { 
          ...DEFAULT_STATE, 
          ...parsed,
          tasks: { ...DEFAULT_STATE.tasks, ...(parsed.tasks || {}) },
          claimedTasks: { ...DEFAULT_STATE.claimedTasks, ...(parsed.claimedTasks || {}) },
          dailyQuests: { ...DEFAULT_STATE.dailyQuests, ...(parsed.dailyQuests || {}) },
          claimedDailyQuests: { ...DEFAULT_STATE.claimedDailyQuests, ...(parsed.claimedDailyQuests || {}) },
          dailyProgress: { ...DEFAULT_STATE.dailyProgress, ...(parsed.dailyProgress || {}) }
        }; 
      } catch (e) {}
    }
    return DEFAULT_STATE;
  });

  const [offlineEarnings, setOfflineEarnings] = useState<number>(0);
  const cps = calculateCPS(state.rigLevels);

  // Initial load logic (offline earnings & daily streak)
  useEffect(() => {
    const now = Date.now();
    let updatedState = { ...state };
    let needsUpdate = false;

    // Offline earnings based on CPS
    if (cps > 0 && state.lastSaved) {
      const secondsOffline = Math.floor((now - state.lastSaved) / 1000);
      const claimableSeconds = Math.min(secondsOffline, 43200); // 12 hours max
      if (claimableSeconds > 60) {
        setOfflineEarnings(claimableSeconds * cps);
      }
    }

    // Daily streak logic
    const todayDate = new Date().toISOString().split('T')[0];
    if (updatedState.lastLoginDate !== todayDate) {
      if (updatedState.lastLoginDate) {
        const lastLogin = new Date(updatedState.lastLoginDate);
        const today = new Date(todayDate);
        const diffDays = Math.ceil(Math.abs(today.getTime() - lastLogin.getTime()) / (1000 * 60 * 60 * 24)); 
        updatedState.streak = diffDays === 1 ? updatedState.streak + 1 : 1;
      } else {
        updatedState.streak = 1;
      }
      updatedState.lastLoginDate = todayDate;
      // Reset daily quests and progress
      updatedState.dailyQuests = { ...DEFAULT_STATE.dailyQuests };
      updatedState.claimedDailyQuests = {};
      updatedState.dailyProgress = { ...DEFAULT_STATE.dailyProgress };
      // Also refill energy
      updatedState.energy = updatedState.maxEnergy;
      needsUpdate = true;
    }

    if (needsUpdate) updateState(updatedState);
  }, []); 

  // Auto-saver
  useEffect(() => {
    const interval = setInterval(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lastSaved: Date.now() }));
    }, 2000);
    return () => clearInterval(interval);
  }, [state]);

  // Main Game Loop (1 sec)
  useEffect(() => {
    const interval = setInterval(() => {
      updateState(prev => {
        let updates: Partial<GameState> = {};
        let changed = false;
        
        // Multiplier check
        if (prev.multiplierExpiresAt && Date.now() > prev.multiplierExpiresAt) {
          updates.multiplier = 1;
          updates.multiplierExpiresAt = null;
          changed = true;
        }
        
        let newEnergy = prev.energy;
        // Energy passive regen
        if (prev.energy < prev.maxEnergy) {
          newEnergy = Math.min(prev.maxEnergy, prev.energy + (prev.energyRegen || 2));
          updates.energy = newEnergy;
          changed = true;
        }

        // CPS passive earn
        const currentCps = calculateCPS(prev.rigLevels);
        if (currentCps > 0) {
          const m = updates.multiplier ?? prev.multiplier;
          const rigEarned = currentCps * m;
          const referralBonus = Math.floor(rigEarned * 0.1 * prev.referralsCount);
          const totalEarned = rigEarned + referralBonus;
          
          updates.coins = prev.coins + totalEarned;
          updates.totalEarned = prev.totalEarned + totalEarned;
          
          if (referralBonus > 0) {
            updates.totalReferralEarnings = prev.totalReferralEarnings + referralBonus;
          }
          changed = true;
        }
        
        return changed ? updates : {};
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const updateState = (updates: Partial<GameState> | ((prev: GameState) => Partial<GameState>)) => {
    setState(prev => {
      const newUpdates = typeof updates === 'function' ? updates(prev) : updates;
      // if no updates do nothing
      if (Object.keys(newUpdates).length === 0) return prev;
      return { ...prev, ...newUpdates };
    });
  };

  const addCoins = (amount: number) => {
    updateState(prev => {
      const newTotalEarned = prev.totalEarned + amount;
      const currentLeagueLevel = LEAGUES.findIndex(l => l.name === getLeague(newTotalEarned).name);
      
      const newTasks = { ...prev.tasks };
      if (currentLeagueLevel >= 1 && !newTasks.reach_silver) {
        newTasks.reach_silver = true;
      }
      if (currentLeagueLevel >= 2 && !newTasks.reach_gold) {
        newTasks.reach_gold = true;
      }
      if (currentLeagueLevel >= 4 && !newTasks.reach_diamond) {
        newTasks.reach_diamond = true;
      }
      
      return { coins: prev.coins + amount, totalEarned: newTotalEarned, tasks: newTasks };
    });
  };

  const buyRig = (rigId: string) => {
    const rig = MINING_RIGS.find(r => r.id === rigId);
    if (!rig) return;
    
    updateState(prev => {
      const currentLevel = prev.rigLevels[rigId] || 0;
      const cost = calculateUpgradeCost(rig.baseCost, currentLevel);
      
      if (prev.coins >= cost) {
        const newRigLevels = {
            ...prev.rigLevels,
            [rigId]: currentLevel + 1
        };
        const newTasks = { ...prev.tasks };
        if (rigId === 'asic_rack' && !newTasks.buy_rack) newTasks.buy_rack = true;
        if (rigId === 'quantum_core' && !newTasks.buy_quantum) newTasks.buy_quantum = true;

        return {
          coins: prev.coins - cost,
          rigLevels: newRigLevels,
          tasks: newTasks
        };
      }
      return {};
    });
  };

  const handleTap = () => {
    if (state.energy <= 0) return 0; // Out of energy

    const isMultiplierActive = state.multiplierExpiresAt && Date.now() <= Math.max(state.multiplierExpiresAt, 0);
    const currentMultiplier = isMultiplierActive ? state.multiplier : 1;
    const earned = state.tapPower * currentMultiplier;
    
    updateState(prev => {
      if (prev.energy <= 0) return {};
      const totalTaps = prev.taps + 1;
      const dailyTaps = prev.dailyProgress.taps + 1;
      
      let newDailyQuests = { ...prev.dailyQuests };
      if (dailyTaps >= 100 && !newDailyQuests.tap_100) newDailyQuests.tap_100 = true;
      
      return { 
        taps: totalTaps, 
        dailyQuests: newDailyQuests,
        dailyProgress: {
          ...prev.dailyProgress,
          taps: dailyTaps
        },
        energy: Math.max(0, prev.energy - 1) // 1 tap consumes 1 energy
      };
    });
    
    addCoins(earned);

    if (state.vibrationEnabled && typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(10);
    }
    return earned;
  };

  const resetState = () => {
    setState(DEFAULT_STATE);
    localStorage.removeItem(STORAGE_KEY);
  };

  const claimOfflineEarnings = () => {
    if (offlineEarnings > 0) {
      addCoins(offlineEarnings);
      setOfflineEarnings(0);
    }
  };

  return { state, cps, updateState, addCoins, buyRig, handleTap, resetState, offlineEarnings, claimOfflineEarnings };
}
