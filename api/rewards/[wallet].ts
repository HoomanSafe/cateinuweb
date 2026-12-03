import type { IncomingMessage, ServerResponse } from 'http';
import { WALLET_ADDRESS_REGEX, getWalletRewards } from '../../src/lib/rewardsEngine';

export default async function handler(
  req: IncomingMessage & { query?: { wallet?: string } },
  res: ServerResponse & { status: (code: number) => any; json: (data: any) => void }
) {
  const wallet = String(req.query?.wallet || '').trim();
  if (!WALLET_ADDRESS_REGEX.test(wallet)) {
    res.status(400).json({ error: 'That does not look like a valid wallet address.' });
    return;
  }
  try {
    const data = await getWalletRewards(wallet);
    res.setHeader('Cache-Control', 's-maxage=15, stale-while-revalidate=30');
    res.status(200).json(data);
  } catch {
    res.status(500).json({ error: 'The tracker did not answer. Try again in a minute.' });
  }
}
