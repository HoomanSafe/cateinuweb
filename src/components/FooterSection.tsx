import { ASSETS } from '../config/assets';
import { SITE_CONFIG } from '../config/site';

interface FooterSectionProps {
  onNavigate: (route: 'home' | 'memes', hash?: string) => void;
  onOpenBuyModal: () => void;
}

export function FooterSection({ onNavigate, onOpenBuyModal }: FooterSectionProps) {
  return (
    <footer className="bg-[var(--black)] pb-8 pt-16">
      <div className="cinu-wrap grid grid-cols-1 items-end justify-items-center gap-7 text-center lg:grid-cols-[1fr_auto_1fr] lg:justify-items-stretch lg:text-left">
        <div>
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home', '#top');
            }}
            className="inline-flex items-center justify-center gap-2.5 font-[var(--display)] text-[1.22rem] font-extrabold tracking-[-0.03em] text-[var(--cream)] lg:justify-start"
          >
            <img
              src={ASSETS.heroMascot}
              alt=""
              referrerPolicy="no-referrer"
              className="h-10 w-10 rounded-full object-cover shadow-[0_0_10px_#f6b6178c]"
            />
            <span>{SITE_CONFIG.brandName}</span>
          </a>
          <p className="mt-2.5 text-[var(--muted)]">{SITE_CONFIG.tagline}</p>
        </div>

        <div
          aria-hidden="true"
          className="-order-1 w-[clamp(84px,8vw,112px)] overflow-hidden rounded-2xl lg:order-none"
          style={{ filter: 'drop-shadow(0 0 40px #f6b6172e)' }}
        >
          <img
            src={ASSETS.coinEmblem}
            alt=""
            referrerPolicy="no-referrer"
            className="aspect-square w-full rounded-full object-cover"
          />
        </div>

        <nav
          aria-label="Footer Links"
          className="flex flex-wrap justify-center gap-x-7 gap-y-3 text-[var(--muted)] lg:justify-end"
        >
          <a
            href={SITE_CONFIG.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--gold-hi)]"
          >
            X
          </a>
          <a
            href={SITE_CONFIG.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-[var(--gold-hi)]"
          >
            Telegram
          </a>
          <a
            href="#rewards"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('home', '#rewards');
            }}
            className="transition-colors hover:text-[var(--gold-hi)]"
          >
            Dashboard
          </a>
          <a
            href="/memes"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('memes');
            }}
            className="transition-colors hover:text-[var(--gold-hi)]"
          >
            Memes
          </a>
          <button
            type="button"
            onClick={onOpenBuyModal}
            className="transition-colors hover:text-[var(--gold-hi)] cursor-pointer"
          >
            Buy
          </button>
        </nav>
      </div>

      <div className="cinu-wrap mt-8 flex flex-col items-center justify-between gap-3 border-t border-[var(--line)] pt-6 text-center text-[0.8rem] text-[var(--muted)] lg:flex-row lg:items-start lg:gap-7 lg:text-left">
        <p className="max-w-[62em]">
          $CINU is a memecoin made for fun. It has no intrinsic value and no promise of financial
          return. Nothing on this page is financial advice. Crypto is volatile, so only put in what
          you can afford to lose.
        </p>
        <p className="whitespace-nowrap">© 2026 Cate Inu</p>
      </div>
    </footer>
  );
}
