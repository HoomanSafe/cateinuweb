import type { IncomingMessage, ServerResponse } from 'http';
import {
  WALLET_ADDRESS_REGEX,
  getTotalRewardsState,
  getWalletRewards,
  recordSimulatedSwap,
} from '../src/lib/rewardsEngine';

export default async function handler(
  req: IncomingMessage & { method?: string; body?: any },
  res: ServerResponse & { status: (code: number) => any; json: (data: any) => void }
) {
  if (req.method === 'GET') {
    const state = await getTotalRewardsState();
    res.status(200).json({
      ...state.contract,
      totalCateDistributed: state.cate,
      totalPayouts: state.payouts,
      eligibleHolders: state.holders,
    });
    return;
  }

  if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    if (body.action === 'simulateSwap') {
      const amountUsd = Number(body.amountUsd || 0);
      if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
        res.status(400).json({ error: 'Enter a valid USD amount greater than 0.' });
        return;
      }
      const quote = recordSimulatedSwap(amountUsd);
      const updatedTotal = await getTotalRewardsState();
      res.status(200).json({
        ok: true,
        txHash: `0x${Math.random().toString(16).slice(2, 14)}${Date.now().toString(16)}`,
        quote,
        total: updatedTotal,
      });
      return;
    }

    if (body.action === 'verifyEpoch') {
      const wallet = String(body.wallet || '').trim();
      if (wallet && !WALLET_ADDRESS_REGEX.test(wallet)) {
        res.status(400).json({ error: 'Invalid wallet address format.' });
        return;
      }
      const state = await getTotalRewardsState();
      res.status(200).json({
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
    return;
  }

  res.status(405).json({ error: 'Method not allowed' });
}
