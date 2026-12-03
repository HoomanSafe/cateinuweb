// Central site configuration — update your X (Twitter), Telegram, and contract links here before deploying to Vercel.
export const SITE_CONFIG = {
  brandName: 'Cate Inu',
  ticker: '$CINU',
  pairTicker: 'CATE',
  tagline: 'Half cat. Half inu. Cate Inu.',
  heroSubtitle: 'The pair coin to CATE. Two legendary memes, one small cat.',

  // Replace these two social URLs and handles with your own X and Telegram links
  xHandle: '@cateinu_',
  xUrl: 'https://x.com/',
  telegramHandle: 'OfficialCateInu',
  telegramUrl: 'https://t.me/',

  // Contract & Market links (chain-agnostic labels)
  contractAddress: 'TBD',
  dexScreenerUrl: 'https://dexscreener.com/',
  swapExternalUrl: 'https://cateinu.xyz/',

  // Tokenomics & Smart Contract Constants
  totalSupply: 1_000_000_000,
  lockedSupplyPercent: 20,
  lockedSupplyTokens: 200_000_000,
  holderRewardFeePercent: 0.3,
  totalTradingFeePercent: 0.55,
  protocolFeePercent: 0.25,
  minHoldingUsdForRewards: 20,
} as const;
