import { ASSETS } from '../config/assets';

export interface MemeItem {
  id: string;
  type: 'image' | 'clip' | 'film';
  title: string;
  caption: string;
  image: string;
  seconds?: number;
  badgeText?: string;
}

export const MEME_ITEMS: MemeItem[] = [
  {
    id: 'film-bestof',
    type: 'film',
    title: 'Best of CINU',
    caption: 'Forty seconds of his finest work.',
    image: ASSETS.filmPoster,
    seconds: 40,
  },
  {
    id: 'cate-diamond',
    type: 'image',
    title: 'Diamond Paws',
    caption: 'Never letting go of the bag.',
    image: ASSETS.memeDiamond,
    badgeText: 'HODL',
  },
  {
    id: 'cate-piggyback',
    type: 'image',
    title: 'Piggyback',
    caption: 'Big brother CATE carrying the pack.',
    image: ASSETS.storyPiggyback,
    badgeText: 'CATE × CINU',
  },
  {
    id: 'clip-goldcoin',
    type: 'clip',
    title: 'Golden Standard',
    caption: 'Holding up the coin on green days and red days.',
    image: ASSETS.heroMascot,
    seconds: 14,
  },
  {
    id: 'general-calm',
    type: 'image',
    title: 'Cool Head, Warm Heart',
    caption: 'Unbothered. Moisturized. Earning CATE.',
    image: ASSETS.meetCalm,
    badgeText: 'ZEN',
  },
  {
    id: 'classic-emblem',
    type: 'image',
    title: 'Minted in Gold',
    caption: 'The official $CINU medallion.',
    image: ASSETS.coinEmblem,
    badgeText: '24K',
  },
  {
    id: 'clip-cooking',
    type: 'clip',
    title: 'He is Cooking',
    caption: 'Every trade sends CATE straight to holders.',
    image: ASSETS.filmPoster,
    seconds: 14,
  },
  {
    id: 'classic-gm',
    type: 'image',
    title: 'GM Pack',
    caption: 'Woke up to fresh CATE rewards.',
    image: ASSETS.heroMascot,
    badgeText: 'GM',
  },
  {
    id: 'cate-family',
    type: 'image',
    title: 'Family Business',
    caption: 'Cat people and dog people, same chat.',
    image: ASSETS.storyPiggyback,
    badgeText: 'PACK',
  },
  {
    id: 'clip-zoomies',
    type: 'clip',
    title: 'Midnight Zoomies',
    caption: 'When volume spikes and the distributor runs.',
    image: ASSETS.memeDiamond,
    seconds: 12,
  },
  {
    id: 'classic-fud',
    type: 'image',
    title: 'FUD Shield',
    caption: 'Small cat, zero worries.',
    image: ASSETS.meetCalm,
    badgeText: 'NO FUD',
  },
  {
    id: 'classic-hodl',
    type: 'image',
    title: 'Pure 24K HODL',
    caption: 'Mint authority revoked. Vaults locked.',
    image: ASSETS.coinEmblem,
    badgeText: 'LOCKED',
  },
];
