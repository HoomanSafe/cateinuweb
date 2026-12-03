import { useEffect, useRef, useState } from 'react';
import type { TotalRewardsResponse } from '../lib/rewardsEngine';

interface PayoutCounterProps {
  totalData: TotalRewardsResponse | null;
}

function formatRelative(ts: number | undefined): string {
  if (!ts) return 'just now';
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - ts);
  if (diff < 90) return 'just now';
  if (diff < 3600) return `${Math.round(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)} h ago`;
  return `${Math.round(diff / 86400)} d ago`;
}

export function PayoutCounter({ totalData }: PayoutCounterProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [displayCate, setDisplayCate] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);

  const targetCate = totalData?.cate ?? 179997.55;
  const targetUsd = totalData?.usd ?? 3252.56;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplayCate(targetCate);
      setHasAnimated(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const start = performance.now();
          const dur = 2400;
          const step = (now: number) => {
            const p = Math.min(1, (now - start) / dur);
            const ease = p === 1 ? 1 : 1 - Math.pow(2, -9 * p);
            setDisplayCate(targetCate * ease);
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.3 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [targetCate, hasAnimated]);

  // Keep synced when simulated swaps update totalData after initial reveal
  useEffect(() => {
    if (hasAnimated) {
      setDisplayCate(targetCate);
    }
  }, [targetCate, hasAnimated]);

  return (
    <section
      ref={sectionRef}
      className="relative overflow-clip bg-[var(--black)] pb-[clamp(40px,5vw,70px)] pt-[clamp(70px,9vw,130px)] text-center"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-[2] w-[min(1200px,130vw)] -translate-x-1/2 -translate-y-1/2 opacity-80"
        style={{
          background:
            'radial-gradient(closest-side, #f6b61733, #f6b6170d 55%, transparent 75%)',
        }}
      />
      <div className="cinu-wrap relative flex flex-col items-center">
        <p className="eyebrow">
          <span className="eyebrow-dot" />
          Paid to holders so far
        </p>

        <p className="gold-text tabular-nums my-[14px] flex flex-wrap items-baseline justify-center gap-x-[0.14em] font-[var(--display)] text-[clamp(3.2rem,13vw,11.5rem)] font-extrabold leading-[0.86] tracking-[-0.06em]">
          <span>
            {Math.round(displayCate).toLocaleString('en-US')}
          </span>
          <i className="not-italic text-[0.26em] tracking-[-0.02em] text-[var(--cream)] [-webkit-text-fill-color:var(--cream)]">
            CATE
          </i>
        </p>

        <p className="max-w-[34em] text-[clamp(1.02rem,1.4vw,1.25rem)] text-[var(--muted)]">
          sent to CINU holders automatically, just for holding{' '}
          <em className="not-italic text-[var(--cream)]">
            · about ${Math.round(targetUsd).toLocaleString('en-US')} at today&apos;s CATE price
          </em>
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center gap-x-7 gap-y-4">
          <span className="inline-flex items-center gap-2.5 font-[var(--mono)] text-[0.76rem] uppercase tracking-[0.1em] text-[var(--muted)]">
            <b className="live-dot inline-block" />
            last payout{' '}
            <strong className="font-medium text-[var(--cream)]">
              {formatRelative(totalData?.last)}
            </strong>
          </span>
          <a href="#rewards" className="btn-cinu btn-cinu-ghost">
            Check your wallet
          </a>
        </div>
      </div>
    </section>
  );
}
