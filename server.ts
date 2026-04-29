import express, { Request, Response, NextFunction } from 'express';
import { createServer as createViteServer } from 'vite';
import admin from 'firebase-admin';
import path from 'path';
import cors from 'cors';
import { getDb } from './db.js';
import crypto from 'crypto';

// Initialize Firebase Admin (only for Auth verification, no DB access needed)
let adminApp;
try {
  adminApp = admin.initializeApp({ projectId: 'smmedge' });
} catch (e) {}

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: admin.auth.DecodedIdToken;
    }
  }
}

// Auth Middleware
async function authenticate(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const token = authHeader.split('Bearer ')[1];
  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Verify token error:', error);
    return res.status(403).json({ error: 'Invalid token' });
  }
}

// --- API ROUTES ---

app.post('/api/register', authenticate, async (req, res) => {
  const db = await getDb();
  const userId = req.user!.uid;
  const email = req.user!.email || '';
  const { referredBy, deviceId } = req.body;
  
  const existingUser = await db.get('users', { userId });
  if (existingUser) {
    return res.json({ message: 'User already exists', user: existingUser });
  }

  // Generate unique referral code
  const referralCode = Math.random().toString(36).substring(2, 8).toUpperCase() + userId.substring(0, 4).toUpperCase();
  const now = Date.now();

  const newUser = {
    userId, email, referralCode, referredBy: referredBy || null,
    deviceId: deviceId || null, createdAt: now, lastActive: now,
    coinBalance: 0, totalEarned: 0, level: 1, xp: 0
  };

  await db.run('users', 'INSERT', newUser);
  
  // If referred, maybe give initial bonus to both?
  if (referredBy) {
    const referrer = await db.get('users', { referralCode: referredBy });
    if (referrer) {
      // Reward referrer immediately, or wait for task completion as per spec
      // We'll log it for now
    }
  }

  res.json({ message: 'Registered successfully', user: newUser });
});

app.get('/api/profile', authenticate, async (req, res) => {
  const db = await getDb();
  const userId = req.user!.uid;
  
  const user = await db.get('users', { userId });
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }
  
  await db.run('users', 'UPDATE', { lastActive: Date.now() }, { userId });
  
  res.json(user);
});

// Sync offline earnings & taps
app.post('/api/sync', authenticate, async (req, res) => {
  const db = await getDb();
  const userId = req.user!.uid;
  const { taps, offlineEarnings } = req.body;
  
  const user = await db.get('users', { userId });
  if (!user) return res.status(404).json({ error: 'User not found' });
  
  // Basic Anti-cheat: Validate max possible taps per sync interval (simplified)
  let validTaps = Math.min(taps, 100); // just an example limit per sync
  let validOffline = Math.min(offlineEarnings, 10000); 
  
  const totalGain = validTaps + validOffline; // simplified 1 tap = 1 coin for backend sync
  
  const newBalance = user.coinBalance + totalGain;
  const newTotal = user.totalEarned + totalGain;
  const newXp = user.xp + totalGain;
  
  let newLevel = user.level;
  let xpThreshold = newLevel * 1000;
  while (newXp >= xpThreshold) {
    newLevel++;
    xpThreshold = newLevel * 1000;
  }
  
  await db.run('users', 'UPDATE', { 
    coinBalance: newBalance, 
    totalEarned: newTotal, 
    xp: newXp, 
    level: newLevel, 
    lastActive: Date.now() 
  }, { userId });

  // Log transaction if significant
  if (totalGain > 0) {
    const crypto = await import('crypto');
    const txId = crypto.randomUUID();
    await db.run('transactions', 'INSERT', {
      id: txId, userId, amount: totalGain, type: 'EARN', description: 'Taps and offline earnings sync', timestamp: Date.now()
    });
  }

  res.json({ success: true, balance: newBalance, level: newLevel });
});

// Withdrawal Request
app.post('/api/withdraw', authenticate, async (req, res) => {
  const db = await getDb();
  const userId = req.user!.uid;
  const { method, amount } = req.body;
  
  const user = await db.get('users', { userId });
  if (!user || user.coinBalance < amount) {
    return res.status(400).json({ error: 'Insufficient balance' });
  }

  // Deduct
  const newBalance = user.coinBalance - amount;
  await db.run('users', 'UPDATE', { coinBalance: newBalance }, { userId });
  
  const crypto = await import('crypto');
  const wId = crypto.randomUUID();
  
  await db.run('withdrawals', 'INSERT', {
    id: wId, userId, amount, method, status: 'processing', timestamp: Date.now()
  });
  
  res.json({ success: true, message: 'Withdrawal requested' });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
