import type { IncomingMessage, ServerResponse } from 'http';
import { getTotalRewardsState } from '../src/lib/rewardsEngine';

export default async function handler(
  _req: IncomingMessage,
  res: ServerResponse & { status: (code: number) => any; json: (data: any) => void }
) {
  try {
    const state = await getTotalRewardsState();
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    res.status(200).json(state);
  } catch {
    res.status(500).json({ error: 'Unable to load rewards tracker right now.' });
  }
}
