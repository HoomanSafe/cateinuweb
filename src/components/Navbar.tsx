import { useEffect, useState } from 'react';
import { ASSETS } from '../config/assets';
import { SITE_CONFIG } from '../config/site';

interface NavbarProps {
  currentRoute: 'home' | 'memes';
  onNavigate: (route: 'home' | 'memes', hash?: string) => void;
  onOpenBuyModal: () => void;
}

export function Navbar({ currentRoute, onNavigate, onOpenBuyModal }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLinkClick = (route: 'home' | 'memes', hash?: string) => {
    setMenuOpen(false);
    onNavigate(route, hash);
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 flex items-center justify-between gap-6 px-[var(--gutter)] transition-all duration-400 ${
          scrolled || menuOpen
            ? 'bg-[#0a0806b8] py-2.5 backdrop-blur-xl backdrop-saturate-150 border-b border-[#f5ead612]'
            : 'py-4'
        }`}
      >
        {/* Brand Zone */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home', '#top');
          }}
          className="inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap font-[var(--display)] text-[1.22rem] font-extrabold tracking-[-0.03em] text-[var(--cream)]"
          aria-label="Cate Inu, back to top"
        >
          <img
            src={ASSETS.heroMascot}
            alt="Cate Inu emblem"
            referrerPolicy="no-referrer"
            className="h-10 w-10 rounded-full object-cover border border-[#f6b61755] shadow-[0_0_14px_rgba(246,182,23,0.45)]"
          />
          <span>{SITE_CONFIG.brandName}</span>
        </a>

        {/* Navigation Links */}
        <nav
          className="hidden lg:flex items-center gap-8 text-[0.92rem] text-[var(--muted)]"
          aria-label="Sections"
        >
          {[
            { label: 'Meet Cate Inu', hash: '#meet' },
            { label: 'Story', hash: '#story' },
            { label: 'Token', hash: '#token' },
            { label: 'Rewards', hash: '#rewards' },
            { label: 'How to buy', hash: '#buy' },
          ].map((item) => (
            <a
              key={item.hash}
              href={item.hash}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick('home', item.hash);
              }}
              className="relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-300 hover:text-[var(--cream)] after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-right after:scale-x-0 after:bg-[var(--gold)] after:transition-transform after:duration-400 hover:after:origin-left hover:after:scale-x-100"
            >
              {item.label}
            </a>
          ))}
          <a
            href="/memes"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('memes');
            }}
            aria-current={currentRoute === 'memes' ? 'page' : undefined}
            className={`relative whitespace-nowrap shrink-0 py-1.5 transition-colors duration-300 after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-full after:origin-right after:bg-[var(--gold)] after:transition-transform after:duration-400 ${
              currentRoute === 'memes'
                ? 'text-[var(--gold-hi)] after:scale-x-100'
                : 'hover:text-[var(--cream)] after:scale-x-0 hover:after:origin-left hover:after:scale-x-100'
            }`}
          >
            Memes
          </a>
        </nav>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          <a
            className="icon-btn-cinu hidden xl:grid"
            href={SITE_CONFIG.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="CINU on X"
          >
            <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current" aria-hidden="true">
              <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" />
            </svg>
          </a>
          <a
            className="icon-btn-cinu hidden xl:grid"
            href={SITE_CONFIG.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="CINU on Telegram"
          >
            <svg viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current" aria-hidden="true">
              <path d="M21.94 4.3 18.7 19.6c-.24 1.08-.88 1.35-1.78.84l-4.93-3.63-2.38 2.29c-.26.26-.48.48-.99.48l.35-5.02L18.1 6.3c.4-.35-.09-.55-.62-.2L6.2 13.2l-4.86-1.52c-1.06-.33-1.08-1.06.22-1.56L20.57 2.8c.88-.33 1.65.2 1.37 1.5z" />
            </svg>
          </a>
          <button
            type="button"
            onClick={onOpenBuyModal}
            className="btn-cinu btn-cinu-gold btn-cinu-sm shrink-0"
          >
            Buy $CINU
          </button>
          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="grid h-[42px] w-[42px] place-items-center rounded-full border border-[var(--line)] lg:hidden"
          >
            <span className="relative block h-[1.5px] w-4">
              <span
                className={`absolute left-0 h-[1.5px] w-4 bg-[var(--cream)] transition-transform duration-300 ${
                  menuOpen ? 'top-0 rotate-45' : '-top-[3px]'
                }`}
              />
              <span
                className={`absolute left-0 h-[1.5px] w-4 bg-[var(--cream)] transition-transform duration-300 ${
                  menuOpen ? 'top-0 -rotate-45' : 'top-[3px]'
                }`}
              />
            </span>
          </button>
        </div>
      </header>

      {/* Mobile Drawer Menu */}
      <div
        className={`fixed inset-0 z-[49] flex flex-col justify-center gap-1.5 bg-[#0a0806f5] px-[var(--gutter)] pb-10 pt-24 backdrop-blur-xl transition-all duration-300 lg:hidden ${
          menuOpen ? 'visible opacity-100' : 'invisible opacity-0 pointer-events-none'
        }`}
      >
        {[
          { label: 'Meet Cate Inu', route: 'home' as const, hash: '#meet' },
          { label: 'Story', route: 'home' as const, hash: '#story' },
          { label: 'Token', route: 'home' as const, hash: '#token' },
          { label: 'Rewards', route: 'home' as const, hash: '#rewards' },
          { label: 'How to buy', route: 'home' as const, hash: '#buy' },
          { label: 'Memes', route: 'memes' as const },
          { label: 'Community', route: 'home' as const, hash: '#community' },
        ].map((item) => (
          <a
            key={item.label}
            href={item.hash || '/memes'}
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick(item.route, item.hash);
            }}
            className="font-[var(--display)] text-[clamp(2.1rem,10vw,3.2rem)] font-extrabold leading-[1.15] tracking-[-0.035em] text-[var(--cream)] hover:text-[var(--gold-hi)]"
          >
            {item.label}
          </a>
        ))}
        <div className="mt-7 flex gap-6 text-[var(--muted)]">
          <a
            href={SITE_CONFIG.xUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--gold-hi)]"
          >
            X
          </a>
          <a
            href={SITE_CONFIG.telegramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[var(--gold-hi)]"
          >
            Telegram
          </a>
          <a
            href="#rewards"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('home', '#rewards');
            }}
            className="hover:text-[var(--gold-hi)]"
          >
            Dashboard
          </a>
        </div>
      </div>
    </>
  );
}
