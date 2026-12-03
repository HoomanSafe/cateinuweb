import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  WALLET_ADDRESS_REGEX,
  getTotalRewardsState,
  getWalletRewards,
  recordSimulatedSwap,
} from './src/lib/rewardsEngine.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function createServer() {
  const app = express();
  app.use(express.json());

  // API: Live Total Rewards & Smart Contract State
  app.get('/api/total', async (_req, res) => {
    try {
      const state = await getTotalRewardsState();
      res.json(state);
    } catch {
      res.status(500).json({ error: 'Unable to load rewards tracker right now.' });
    }
  });

  // API: Wallet Reward Checker
  app.get('/api/rewards/:wallet', async (req, res) => {
    const wallet = (req.params.wallet || '').trim();
    if (!WALLET_ADDRESS_REGEX.test(wallet)) {
      res.status(400).json({
        error: 'That does not look like a valid wallet address.',
      });
      return;
    }
    try {
      const data = await getWalletRewards(wallet);
      res.json(data);
    } catch {
      res.status(500).json({ error: 'The tracker did not answer. Try again in a minute.' });
    }
  });

  // API: Smart Contract Read & Action Endpoints
  app.get('/api/contract', async (_req, res) => {
    const state = await getTotalRewardsState();
    res.json({
      ...state.contract,
      totalCateDistributed: state.cate,
      totalPayouts: state.payouts,
      eligibleHolders: state.holders,
    });
  });

  app.post('/api/contract', async (req, res) => {
    const action = req.body?.action;
    if (action === 'simulateSwap') {
      const amountUsd = Number(req.body?.amountUsd || 0);
      if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
        res.status(400).json({ error: 'Enter a valid USD amount greater than 0.' });
        return;
      }
      const quote = recordSimulatedSwap(amountUsd);
      const updatedTotal = await getTotalRewardsState();
      res.json({
        ok: true,
        txHash: `0x${Math.random().toString(16).slice(2, 14)}${Date.now().toString(16)}`,
        quote,
        total: updatedTotal,
      });
      return;
    }

    if (action === 'verifyEpoch') {
      const wallet = String(req.body?.wallet || '').trim();
      if (wallet && !WALLET_ADDRESS_REGEX.test(wallet)) {
        res.status(400).json({ error: 'Invalid wallet address format.' });
        return;
      }
      const state = await getTotalRewardsState();
      res.json({
        ok: true,
        verifiedAt: Math.floor(Date.now() / 1000),
        epochBlock: 329_480_100 + (Math.floor(Date.now() / 1000) % 10000),
        proofHash: `0x${(Date.now() * 1337).toString(16)}f9a2`,
        mintAuthorityRevoked: state.contract.mintAuthorityRevoked,
        lockedPercent: state.contract.lockedPercent,
        walletEligible: wallet ? (await getWalletRewards(wallet)).eligible : null,
      });
      return;
    }

    res.status(400).json({ error: 'Unsupported contract action.' });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cate Inu server running on http://0.0.0.0:${PORT}`);
  });
}

createServer();
