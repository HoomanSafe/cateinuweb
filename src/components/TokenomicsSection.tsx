import { useEffect, useRef, useState } from 'react';
import { Coin3DCanvas } from './Coin3DCanvas';
import { CopyAddressBar } from './CopyAddressBar';

export function TokenomicsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [animated, setAnimated] = useState(false);
  const [supplyM, setSupplyM] = useState(0);
  const [rewardFee, setRewardFee] = useState(0);
  const [lockedPct, setLockedPct] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setSupplyM(1000);
      setRewardFee(0.3);
      setLockedPct(20);
      setAnimated(true);
      return;
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !animated) {
          setAnimated(true);
          const start = performance.now();
          const dur = 1600;
          const step = (now: number) => {
            const p = Math.min(1, (now - start) / dur);
            const ease = 1 - Math.pow(1 - p, 3);
            setSupplyM(Math.round(1000 * ease));
            setRewardFee(Number((0.3 * ease).toFixed(2)));
            setLockedPct(Math.round(20 * ease));
            if (p < 1) requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [animated]);

  return (
    <section
      ref={sectionRef}
      id="token"
      className="theme-orange overflow-clip py-[clamp(90px,12vw,170px)]"
    >
      <div className="cinu-wrap grid grid-cols-1 items-center gap-[clamp(24px,5vw,80px)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <Coin3DCanvas />

        <div>
          <p className="eyebrow dark">
            <span className="eyebrow-dot" />
            Tokenomics
          </p>
          <h2 className="cinu-h2 mb-6 mt-4 text-[var(--dark)]">
            Nothing
            <br />
            up his sleeve.
          </h2>
          <p className="cinu-lead max-w-[26em] text-[var(--dark)]">
            Fair launched, with the same rules for everyone. No presale, nothing hidden, and part
            of every trade goes back to holders.
          </p>

          <dl className="my-10 grid grid-cols-1 gap-5 border-t-[1.5px] border-[#1a0f0447] sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.25fr)_minmax(0,0.95fr)]">
            <div className="pt-5">
              <dt className="tabular-nums font-[var(--display)] text-[clamp(2rem,3.9vw,4.2rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-[var(--dark)]">
                {supplyM >= 995 ? '1B' : `${supplyM}M`}
              </dt>
              <dd className="mt-2.5 max-w-[15em] text-[0.95rem] leading-[1.4] text-[#1a0f04c2]">
                Launch supply. Mint authority is revoked, so no more can be made.
              </dd>
            </div>
            {/*<div className="pt-5">
              <dt className="tabular-nums font-[var(--display)] text-[clamp(2rem,3.9vw,4.2rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-[var(--dark)]">
                {rewardFee.toFixed(2)}%
              </dt>
              <dd className="mt-2.5 max-w-[15em] text-[0.95rem] leading-[1.4] text-[#1a0f04c2]">
                Of every trade is paid to holders in CATE automatically. The total trading fee is
                0.55%.
              </dd>
            </div>
            <div className="pt-5">
              <dt className="tabular-nums font-[var(--display)] text-[clamp(2rem,3.9vw,4.2rem)] font-extrabold leading-[0.95] tracking-[-0.05em] text-[var(--dark)]">
                {lockedPct}%
              </dt>
              <dd className="mt-2.5 max-w-[15em] text-[0.95rem] leading-[1.4] text-[#1a0f04c2]">
                Of supply locked in immutable vesting vaults so far.
              </dd>
            </div>*/}
          </dl>

          <CopyAddressBar variant="orange" />
        </div>
      </div>
    </section>
  );
}
