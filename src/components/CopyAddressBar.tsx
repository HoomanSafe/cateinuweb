import { useState } from 'react';
import { SITE_CONFIG } from '../config/site';
import { useCoinBurst } from './CoinBurstContext';

interface CopyAddressBarProps {
  variant?: 'dark' | 'orange';
}

export function CopyAddressBar({ variant = 'dark' }: CopyAddressBarProps) {
  const [copied, setCopied] = useState(false);
  const { triggerBurst } = useCoinBurst();

  const handleCopy = async (e: React.MouseEvent<HTMLButtonElement>) => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.contractAddress);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = SITE_CONFIG.contractAddress;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }

    setCopied(true);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBurst(e.clientX || rect.right - 36, e.clientY || rect.top + rect.height / 2, 14);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const isOrange = variant === 'orange';

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label="Copy contract address"
      className={`ca-bar ${isOrange ? 'ca-bar-dark' : ''}`}
    >
      <span
        className={`text-[0.7rem] tracking-[0.12em] font-semibold ${
          isOrange ? 'text-[var(--dark)]' : 'text-[var(--gold)]'
        }`}
      >
        CA
      </span>
      <span
        className={`min-w-0 truncate ${
          isOrange ? 'text-[var(--dark)]' : 'text-[var(--cream)]'
        }`}
      >
        {SITE_CONFIG.contractAddress}
      </span>
      <span
        className={`min-w-[74px] flex-none rounded-full px-4 py-2 text-center font-[var(--body)] text-[0.8rem] font-semibold transition-colors duration-300 ${
          copied
            ? isOrange
              ? 'bg-[var(--black)] text-[var(--gold-hi)]'
              : 'bg-[var(--gold)] text-[var(--dark)]'
            : isOrange
              ? 'bg-[var(--dark)] text-[var(--cream)]'
              : 'bg-[var(--cream)] text-[var(--dark)]'
        }`}
      >
        {copied ? 'Copied' : 'Copy'}
      </span>
    </button>
  );
}
