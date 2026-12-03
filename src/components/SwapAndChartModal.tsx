import { useEffect, useState } from 'react';
import { ArrowDownUp, CheckCircle2, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { TotalRewardsResponse } from '../lib/rewardsEngine';
import { CopyAddressBar } from './CopyAddressBar';

interface SwapAndChartModalProps {
  mode: 'buy' | 'chart' | null;
  totalData: TotalRewardsResponse | null;
  onClose: () => void;
  onRefreshTotal: (updated?: TotalRewardsResponse) => void;
}

const CHART_POINTS: Record<'1H' | '24H' | '7D', number[]> = {
  '1H': [412, 415, 413, 418, 421, 419, 424, 426, 425, 428],
  '24H': [368, 375, 371, 389, 396, 392, 405, 416, 421, 428],
  '7D': [290, 315, 308, 342, 338, 365, 381, 404, 415, 428],
};

export function SwapAndChartModal({
  mode,
  totalData,
  onClose,
  onRefreshTotal,
}: SwapAndChartModalProps) {
  const [activeMode, setActiveMode] = useState<'buy' | 'chart'>(mode ?? 'buy');
  const [timeframe, setTimeframe] = useState<'1H' | '24H' | '7D'>('24H');
  const [payUsd, setPayUsd] = useState('250');
  const [swapping, setSwapping] = useState(false);
  const [swapDone, setSwapDone] = useState<{
    txHash: string;
    cinuOutput: number;
    cateGenerated: number;
  } | null>(null);

  useEffect(() => {
    if (mode) {
      setActiveMode(mode);
      setSwapDone(null);
    }
  }, [mode]);

  useEffect(() => {
    if (!mode) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mode, onClose]);

  if (!mode) return null;

  const cinuPrice = totalData?.cinuPrice ?? 0.000428;
  const catePrice = totalData?.price ?? 0.01807;
  const usdVal = Math.max(0, Number(payUsd) || 0);
  const totalFeeUsd = usdVal * 0.0055;
  const rewardFeeUsd = usdVal * 0.003;
  const receiveCinu = (usdVal - totalFeeUsd) / cinuPrice;
  const generatedCate = rewardFeeUsd / catePrice;

  const handleExecuteSwap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (usdVal <= 0) return;
    setSwapping(true);
    try {
      const res = await fetch('/api/contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'simulateSwap', amountUsd: usdVal }),
      });
      const json = await res.json();
      if (res.ok && json.ok) {
        setSwapDone({
          txHash: json.txHash,
          cinuOutput: json.quote.cinuOutput,
          cateGenerated: json.quote.cateGenerated,
        });
        onRefreshTotal(json.total);
      }
    } finally {
      setSwapping(false);
    }
  };

  // Build SVG path for chart
  const pts = CHART_POINTS[timeframe];
  const minP = Math.min(...pts) - 10;
  const maxP = Math.max(...pts) + 10;
  const svgPts = pts
    .map((v, i) => {
      const x = (i / (pts.length - 1)) * 420;
      const y = 140 - ((v - minP) / (maxP - minP)) * 120;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="$CINU Swap and Market Chart"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[85] flex items-center justify-center bg-[#060504e6] p-4 backdrop-blur-xl"
    >
      <div className="relative w-full max-w-[560px] rounded-[28px] border border-[#f6b61747] bg-[var(--ink)] p-6 shadow-[0_40px_120px_-30px_#f6a01766] sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-5 top-5 grid h-10 w-10 place-items-center rounded-full border border-[var(--line)] text-[var(--cream)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-hi)] cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Mode Switcher */}
        <div className="mb-6 inline-flex rounded-full border border-[var(--line)] bg-[#0a080699] p-1">
          <button
            type="button"
            onClick={() => setActiveMode('buy')}
            className={`rounded-full px-5 py-1.5 text-[0.86rem] font-semibold transition-colors cursor-pointer ${
              activeMode === 'buy'
                ? 'bg-[var(--gold)] text-[var(--dark)]'
                : 'text-[var(--muted)] hover:text-[var(--cream)]'
            }`}
          >
            Swap $CINU
          </button>
          <button
            type="button"
            onClick={() => setActiveMode('chart')}
            className={`rounded-full px-5 py-1.5 text-[0.86rem] font-semibold transition-colors cursor-pointer ${
              activeMode === 'chart'
                ? 'bg-[var(--gold)] text-[var(--dark)]'
                : 'text-[var(--muted)] hover:text-[var(--cream)]'
            }`}
          >
            Live Chart
          </button>
        </div>

        {activeMode === 'buy' ? (
          <form onSubmit={handleExecuteSwap} className="space-y-4">
            <h3 className="cinu-h3 text-[1.6rem] text-[var(--cream)]">
              Instant $CINU Swap Router
            </h3>
            <p className="text-[0.88rem] text-[var(--muted)]">
              0.55% total fee · 0.30% automatically buys &amp; distributes CATE to holders.
            </p>

            <div className="rounded-2xl border border-[var(--line)] bg-[#0a0806a3] p-4">
              <div className="flex items-center justify-between text-[0.76rem] font-[var(--mono)] uppercase tracking-[0.08em] text-[var(--muted)]">
                <span>You Pay (USD Value)</span>
                <span>Spot: ${cinuPrice.toFixed(6)}</span>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="font-[var(--mono)] text-xl text-[var(--gold)]">$</span>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={payUsd}
                  onChange={(e) => setPayUsd(e.target.value)}
                  className="w-full bg-transparent font-[var(--display)] text-2xl font-extrabold text-[var(--cream)] outline-none tabular-nums"
                />
              </div>
            </div>

            <div className="flex justify-center">
              <span className="grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] bg-[var(--panel)] text-[var(--gold)]">
                <ArrowDownUp className="h-4 w-4" />
              </span>
            </div>

            <div className="rounded-2xl border border-[var(--line)] bg-[#0a0806a3] p-4">
              <div className="flex items-center justify-between text-[0.76rem] font-[var(--mono)] uppercase tracking-[0.08em] text-[var(--muted)]">
                <span>You Receive</span>
                <span className="text-[var(--gold-hi)]">+{generatedCate.toFixed(2)} CATE to pool</span>
              </div>
              <p className="mt-2 font-[var(--display)] text-2xl font-extrabold text-[var(--gold-hi)] tabular-nums">
                {Math.round(receiveCinu).toLocaleString('en-US')} $CINU
              </p>
            </div>

            <button
              type="submit"
              disabled={swapping}
              className="btn-cinu btn-cinu-gold w-full"
            >
              {swapping ? 'Executing Swap...' : 'Execute Simulated Swap'}
            </button>

            {swapDone && (
              <div className="flex items-start gap-2.5 rounded-2xl border border-[#5fe08a4d] bg-[#5fe08a12] p-3.5 text-[0.84rem] text-[#5fe08a]">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <div>
                  <p className="font-semibold">
                    Swapped for {Math.round(swapDone.cinuOutput).toLocaleString('en-US')} $CINU
                  </p>
                  <p className="font-[var(--mono)] text-[0.72rem] text-[var(--muted)]">
                    +{swapDone.cateGenerated.toFixed(2)} CATE sent to holder rewards · {swapDone.txHash}
                  </p>
                </div>
              </div>
            )}

            <div className="pt-2">
              <CopyAddressBar variant="dark" />
            </div>
          </form>
        ) : (
          <div className="space-y-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <p className="font-[var(--mono)] text-[0.74rem] uppercase tracking-[0.1em] text-[var(--muted)]">
                  CINU / CATE Pair Market
                </p>
                <p className="mt-1 font-[var(--display)] text-3xl font-extrabold text-[var(--gold-hi)] tabular-nums">
                  ${cinuPrice.toFixed(6)}
                </p>
              </div>
              <div className="flex gap-1.5">
                {(['1H', '24H', '7D'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`rounded-lg px-3 py-1 font-[var(--mono)] text-[0.74rem] cursor-pointer ${
                      timeframe === tf
                        ? 'bg-[var(--gold)] text-[var(--dark)] font-semibold'
                        : 'border border-[var(--line)] text-[var(--muted)]'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Clean Chart */}
            <div className="rounded-2xl border border-[var(--line)] bg-[#0a080699] p-4">
              <svg viewBox="0 0 420 150" className="h-40 w-full overflow-visible">
                <defs>
                  <linearGradient id="cinuArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#f6b617" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#f6b617" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <polygon
                  points={`0,150 ${svgPts} 420,150`}
                  fill="url(#cinuArea)"
                />
                <polyline
                  fill="none"
                  stroke="#ffdc7a"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={svgPts}
                />
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-3 border-t border-[var(--line)] pt-4 text-[0.84rem]">
              <div>
                <span className="block font-[var(--mono)] text-[0.68rem] uppercase text-[var(--muted)]">
                  Market Cap
                </span>
                <strong className="tabular-nums text-[var(--cream)]">
                  ${Math.round(totalData?.contract.marketCapUsd ?? 428000).toLocaleString('en-US')}
                </strong>
              </div>
              <div>
                <span className="block font-[var(--mono)] text-[0.68rem] uppercase text-[var(--muted)]">
                  24h Volume
                </span>
                <strong className="tabular-nums text-[var(--cream)]">
                  ${Math.round(totalData?.contract.volume24hUsd ?? 292400).toLocaleString('en-US')}
                </strong>
              </div>
              <div>
                <span className="block font-[var(--mono)] text-[0.68rem] uppercase text-[var(--muted)]">
                  Liquidity
                </span>
                <strong className="tabular-nums text-[var(--cream)]">
                  ${Math.round(totalData?.contract.poolLiquidityUsd ?? 184500).toLocaleString('en-US')}
                </strong>
              </div>
            </div>

            <a
              href={SITE_CONFIG.dexScreenerUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-cinu btn-cinu-ghost w-full"
            >
              Open External DexScreener
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
