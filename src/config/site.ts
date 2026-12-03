// Central site configuration — update your X (Twitter), Telegram, and contract links here before deploying to Vercel.
export const SITE_CONFIG = {
  brandName: 'Cate Inu',
  ticker: '$CINU',
  pairTicker: 'CATE',
  tagline: 'Half cat. Half inu. Cate Inu.',
  heroSubtitle: 'The pair coin to CATE. Two legendary memes, one small cat.',

  // Replace these two social URLs and handles with your own X and Telegram links
  xHandle: '@cateinu_',
  xUrl: 'https://x.com/cateinu_',
  telegramHandle: 'OfficialCateInu',
  telegramUrl: 'https://t.me/OfficialCateInu',

  // Contract & Market links (chain-agnostic labels)
  contractAddress: 'CvXQ9qEriGgTbMWyF8L1U7oqn9ev8A49N1dzNE8cpump',
  dexScreenerUrl: 'https://dexscreener.com/',
  swapExternalUrl: 'https://cateinu.fun/',

  // Tokenomics & Smart Contract Constants
  totalSupply: 1_000_000_000,
  lockedSupplyPercent: 20,
  lockedSupplyTokens: 200_000_000,
  holderRewardFeePercent: 0.3,
  totalTradingFeePercent: 0.55,
  protocolFeePercent: 0.25,
  minHoldingUsdForRewards: 20,
} as const;
