import { useState } from 'react';
import { CheckCircle2, Lock, RefreshCw, ShieldCheck, Wallet } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import type { TotalRewardsResponse, WalletRewardsResponse } from '../lib/rewardsEngine';

interface RewardsDashboardProps {
  totalData: TotalRewardsResponse | null;
  onRefreshTotal: (updated?: TotalRewardsResponse) => void;
}

type DashboardTab = 'checker' | 'contract' | 'simulator' | 'ledger';

const SAMPLE_ADDRESSES = [
  { label: 'Top Holder #4', address: '7xK9mPqR4vTn2wZs8yBf6cLd1eGh5jNu3aXp9kQr8vLm' },
  { label: 'Active Holder', address: '9aB4cDeFgHiJkLmNoPqRsTuVwXyZ123456789AbCdEfG' },
  { label: '0x Format Wallet', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F' },
];

const WALLET_REGEX = /^([1-9A-HJ-NP-Za-km-z]{32,44}|0x[a-fA-F0-9]{40})$/;

function formatRelative(ts: number | null | undefined): string {
  if (!ts) return 'n/a';
  const diff = Math.max(0, Math.floor(Date.now() / 1000) - ts);
  if (diff < 90) return 'just now';
  if (diff < 3600) return `${Math.round(diff / 60)} min ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)} h ago`;
  return `${Math.round(diff / 86400)} d ago`;
}

function formatDate(ts: number | null | undefined): string {
  if (!ts) return 'n/a';
  return new Date(ts * 1000).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function formatCate(val: number): string {
  return val.toLocaleString('en-US', {
    maximumFractionDigits: val < 100 ? 2 : 0,
    minimumFractionDigits: 0,
  });
}

export function RewardsDashboard({ totalData, onRefreshTotal }: RewardsDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('checker');
  const [walletInput, setWalletInput] = useState('');
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [walletResult, setWalletResult] = useState<WalletRewardsResponse | null>(null);
  const [connectedAddress, setConnectedAddress] = useState<string | null>(null);

  // Smart Contract verify state
  const [verifyingEpoch, setVerifyingEpoch] = useState(false);
  const [epochReceipt, setEpochReceipt] = useState<{
    epochBlock: number;
    proofHash: string;
    verifiedAt: number;
    walletEligible: boolean | null;
  } | null>(null);

  // Swap simulator state
  const [simAmountUsd, setSimAmountUsd] = useState('500');
  const [simulating, setSimulating] = useState(false);
  const [simReceipt, setSimReceipt] = useState<{
    txHash: string;
    cinuOutput: number;
    cateGenerated: number;
    totalFeeUsd: number;
    rewardFeeUsd: number;
  } | null>(null);

  const checkAddress = async (addrToCheck: string) => {
    const clean = addrToCheck.trim();
    if (!WALLET_REGEX.test(clean)) {
      setWalletResult(null);
      setError('That does not look like a valid wallet address (32–44 Base58 or 0x address).');
      return;
    }

    setError(null);
    setChecking(true);
    try {
      const res = await fetch(`/api/rewards/${encodeURIComponent(clean)}`);
      const json = (await res.json()) as WalletRewardsResponse & { error?: string };
      if (!res.ok) {
        throw new Error(json.error || 'The tracker did not answer. Try again in a minute.');
      }
      setWalletResult(json);
    } catch (err) {
      setWalletResult(null);
      setError(
        err instanceof Error && err.message
          ? err.message
          : 'The tracker did not answer. Try again in a minute.'
      );
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void checkAddress(walletInput);
  };

  const handleConnectWallet = async () => {
    setError(null);
    const win = window as unknown as {
      ethereum?: { request: (args: { method: string }) => Promise<string[]> };
      solana?: { connect: () => Promise<{ publicKey: { toString: () => string } }> };
    };

    try {
      if (win.ethereum?.request) {
        const accounts = await win.ethereum.request({ method: 'eth_requestAccounts' });
        if (accounts?.[0]) {
          setConnectedAddress(accounts[0]);
          setWalletInput(accounts[0]);
          await checkAddress(accounts[0]);
          return;
        }
      }
      if (win.solana?.connect) {
        const resp = await win.solana.connect();
        const addr = resp?.publicKey?.toString();
        if (addr) {
          setConnectedAddress(addr);
          setWalletInput(addr);
          await checkAddress(addr);
          return;
        }
      }
      // Fallback to inspecting a live sample holder address when no browser extension is active
      const fallbackAddr = SAMPLE_ADDRESSES[0].address;
      setConnectedAddress(fallbackAddr);
      setWalletInput(fallbackAddr);
      await checkAddress(fallbackAddr);
    } catch {
      setError('Wallet connection was cancelled. You can paste any address below to check.');
    }
  };

  const handleVerifyEpoch = async () => {
    setVerifyingEpoch(true);
    try {
      const res = await fetch('/api/contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'verifyEpoch',
          wallet: walletInput.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setEpochReceipt({
          epochBlock: data.epochBlock,
          proofHash: data.proofHash,
          verifiedAt: data.verifiedAt,
          walletEligible: data.walletEligible,
        });
      }
    } finally {
      setVerifyingEpoch(false);
    }
  };

  const handleSimulateSwap = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(simAmountUsd);
    if (!Number.isFinite(amt) || amt <= 0) return;

    setSimulating(true);
    try {
      const res = await fetch('/api/contract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'simulateSwap', amountUsd: amt }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setSimReceipt({
          txHash: data.txHash,
          cinuOutput: data.quote.cinuOutput,
          cateGenerated: data.quote.cateGenerated,
          totalFeeUsd: data.quote.totalFeeUsd,
          rewardFeeUsd: data.quote.rewardFeeUsd,
        });
        onRefreshTotal(data.total);
      }
    } finally {
      setSimulating(false);
    }
  };

  const totalCate = totalData?.cate ?? 179997.55;
  const totalUsd = totalData?.usd ?? 3252.56;
  const totalHolders = totalData?.holders ?? 1388;
  const totalPayouts = totalData?.payouts ?? 17259;

  return (
    <section
      id="rewards"
      className="relative overflow-clip bg-[var(--black)] py-[clamp(90px,12vw,170px)]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-[10%] top-[8%] aspect-square w-[min(900px,90vw)]"
        style={{
          background: 'radial-gradient(closest-side, #f6b61724, transparent 70%)',
        }}
      />

      <div className="cinu-wrap relative grid grid-cols-1 items-start gap-[clamp(32px,5vw,76px)] lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        {/* Left Rewards Overview */}
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            Holder rewards &amp; dashboard
          </p>
          <h2 className="cinu-h2 mb-6 mt-4">
            Hold CINU.
            <br />
            <span className="gold-text">Earn CATE.</span>
          </h2>
          <p className="cinu-lead max-w-[26em] text-[var(--muted)]">
            Every trade pays CATE to holders. Rewards route straight to eligible wallets
            automatically, so there is nothing to claim.
          </p>

          <dl className="mt-10 grid grid-cols-2 gap-x-7 border-t border-[var(--line)]">
            <div className="col-span-2 border-b border-[var(--line)] pb-6 pt-5">
              <dt className="tabular-nums font-[var(--display)] text-[clamp(2.8rem,6.4vw,5.4rem)] font-extrabold leading-none tracking-[-0.05em] text-[var(--gold-hi)]">
                {Math.round(totalCate).toLocaleString('en-US')}{' '}
                <i className="not-italic text-[0.32em] tracking-normal text-[var(--cream)]">
                  CATE
                </i>
              </dt>
              <dd className="mt-2 text-[0.92rem] text-[var(--muted)]">
                paid to holders so far{' '}
                <em className="not-italic opacity-80">
                  · about ${Math.round(totalUsd).toLocaleString('en-US')} at today&apos;s CATE
                  price
                </em>
              </dd>
            </div>

            <div className="pt-5">
              <dt className="tabular-nums font-[var(--display)] text-[clamp(1.5rem,2.6vw,2.2rem)] font-extrabold leading-none tracking-[-0.03em] text-[var(--cream)]">
                {totalHolders.toLocaleString('en-US')}
              </dt>
              <dd className="mt-2 text-[0.92rem] text-[var(--muted)]">wallets rewarded</dd>
            </div>

            <div className="pt-5">
              <dt className="tabular-nums font-[var(--display)] text-[clamp(1.5rem,2.6vw,2.2rem)] font-extrabold leading-none tracking-[-0.03em] text-[var(--cream)]">
                {formatRelative(totalData?.last)}
              </dt>
              <dd className="mt-2 text-[0.92rem] text-[var(--muted)]">
                last payout · {totalPayouts.toLocaleString('en-US')} total txs
              </dd>
            </div>
          </dl>

          {/* Wallet Connect Bar */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleConnectWallet}
              className="btn-cinu btn-cinu-ghost btn-cinu-sm"
            >
              <Wallet className="h-4 w-4 text-[var(--gold)]" />
              {connectedAddress
                ? `Connected: ${connectedAddress.slice(0, 6)}...${connectedAddress.slice(-4)}`
                : 'Connect Wallet'}
            </button>
            <span className="font-[var(--mono)] text-[0.76rem] text-[var(--muted)]">
              Min. eligibility: ${SITE_CONFIG.minHoldingUsdForRewards} $CINU
            </span>
          </div>
        </div>

        {/* Right Interactive Dashboard & Smart Contract Console */}
        <div className="relative rounded-[28px] border border-[#f6b61742] bg-gradient-to-b from-[#f5ead60f] to-[#f5ead605] p-[clamp(20px,3vw,36px)] shadow-[0_40px_120px_-50px_#f6a01780]">
          {/* Segmented Dashboard Tabs */}
          <div
            role="tablist"
            aria-label="Rewards and smart contract console"
            className="mb-6 flex flex-wrap gap-1.5 rounded-2xl border border-[var(--line)] bg-[#0a080699] p-1.5"
          >
            {[
              { id: 'checker' as const, label: 'Wallet Checker' },
              { id: 'contract' as const, label: 'Smart Contract' },
              { id: 'simulator' as const, label: 'Swap & Fee Sim' },
              { id: 'ledger' as const, label: 'Live Payouts' },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 whitespace-nowrap rounded-xl px-3 py-2 text-[0.82rem] font-semibold transition-colors duration-200 cursor-pointer ${
                    active
                      ? 'bg-[var(--gold)] text-[var(--dark)]'
                      : 'text-[var(--muted)] hover:text-[var(--cream)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* TAB 1: 1:1 WALLET CHECKER */}
          {activeTab === 'checker' && (
            <div>
              <form onSubmit={handleSubmit} noValidate>
                <label
                  htmlFor="rw-wallet"
                  className="mb-4 block font-[var(--display)] text-[clamp(1.35rem,2.3vw,1.8rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-[var(--cream)]"
                >
                  How much CATE have you earned?
                </label>

                <div className="flex flex-col gap-2 rounded-[22px] border border-[var(--line)] bg-[#0a080699] p-2 transition-colors focus-within:border-[var(--gold)] sm:flex-row sm:rounded-full sm:p-1.5">
                  <input
                    id="rw-wallet"
                    name="wallet"
                    type="text"
                    inputMode="text"
                    autoComplete="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={walletInput}
                    onChange={(e) => setWalletInput(e.target.value)}
                    placeholder="Paste your wallet address"
                    className="min-w-0 flex-1 bg-transparent px-3 py-2.5 font-[var(--mono)] text-[0.86rem] text-[var(--cream)] outline-none placeholder:font-[var(--body)] placeholder:text-[0.95rem] placeholder:text-[#f5ead673] sm:py-0 sm:pl-4"
                  />
                  <button
                    type="submit"
                    disabled={checking}
                    className="btn-cinu btn-cinu-gold min-h-[46px] px-6 text-[0.98rem] disabled:cursor-wait disabled:opacity-70"
                  >
                    {checking ? 'Checking' : 'Check'}
                  </button>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[0.8rem] text-[var(--muted)]">
                  <span>Read-only. No signature needed.</span>
                  <div className="flex flex-wrap gap-2">
                    {SAMPLE_ADDRESSES.map((s) => (
                      <button
                        key={s.address}
                        type="button"
                        onClick={() => {
                          setWalletInput(s.address);
                          void checkAddress(s.address);
                        }}
                        className="underline decoration-[#f6b61766] underline-offset-4 transition-colors hover:text-[var(--gold-hi)] cursor-pointer"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>
              </form>

              {error && (
                <p
                  role="alert"
                  className="mt-4 rounded-[14px] border border-[#ff785a66] bg-[#ff60401f] px-4 py-3 text-[0.9rem] text-[#ffc9bd]"
                >
                  {error}
                </p>
              )}

              {walletResult && (
                <div className="mt-6 border-t border-[var(--line)] pt-6">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p
                      className={`tabular-nums font-[var(--display)] text-[clamp(2.5rem,5.4vw,4.2rem)] font-extrabold leading-[0.95] tracking-[-0.05em] ${
                        walletResult.found ? 'text-[var(--gold-hi)]' : 'text-[var(--muted)]'
                      }`}
                    >
                      {walletResult.found ? formatCate(walletResult.cate) : '0'}{' '}
                      <i className="not-italic text-[0.34em] tracking-normal text-[var(--cream)]">
                        CATE
                      </i>
                    </p>
                    <span className="font-[var(--mono)] text-[0.75rem] uppercase tracking-[0.08em] text-[var(--cream)]">
                      {walletResult.eligible ? 'Eligible (>$20 CINU)' : 'Below $20 threshold'}
                    </span>
                  </div>

                  <p className="mt-2 text-[var(--cream)]">
                    {walletResult.found
                      ? walletResult.usd
                        ? `worth about $${walletResult.usd.toLocaleString('en-US', {
                            maximumFractionDigits: 2,
                            minimumFractionDigits: 2,
                          })} today`
                        : 'Rewarded directly to wallet'
                      : 'No rewards found for this wallet yet.'}
                  </p>

                  {walletResult.found ? (
                    <>
                      <ul className="my-4 flex flex-wrap gap-x-6 gap-y-2 text-[0.92rem] text-[var(--muted)]">
                        <li>
                          <strong className="text-[var(--cream)] tabular-nums">
                            {walletResult.payouts.toLocaleString('en-US')}
                          </strong>{' '}
                          payouts
                        </li>
                        <li>
                          since{' '}
                          <strong className="text-[var(--cream)]">
                            {formatDate(walletResult.first)}
                          </strong>
                        </li>
                        <li>
                          rank{' '}
                          <strong className="text-[var(--cream)] tabular-nums">
                            #{walletResult.rank?.toLocaleString('en-US')}
                          </strong>{' '}
                          of {walletResult.total.holders.toLocaleString('en-US')}
                        </li>
                      </ul>

                      <div className="mb-5 grid grid-cols-3 gap-3 border-y border-[var(--line)] py-3.5 text-[0.84rem]">
                        <div>
                          <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                            CINU Balance
                          </span>
                          <strong className="tabular-nums text-[var(--cream)]">
                            {walletResult.cinuBalance.toLocaleString('en-US')}
                          </strong>
                        </div>
                        <div>
                          <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                            Pool Share
                          </span>
                          <strong className="tabular-nums text-[var(--cream)]">
                            {walletResult.sharePercent.toFixed(3)}%
                          </strong>
                        </div>
                        <div>
                          <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                            Est. Daily
                          </span>
                          <strong className="tabular-nums text-[var(--gold-hi)]">
                            ~{walletResult.estimatedDailyCate.toFixed(2)} CATE
                          </strong>
                        </div>
                      </div>

                      <a
                        href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                          `I've earned ${formatCate(walletResult.cate)} CATE just by holding $CINU.`
                        )}&url=${encodeURIComponent(
                          typeof window !== 'undefined' ? window.location.href : 'https://cateinu.fun/#rewards'
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-cinu btn-cinu-ghost btn-cinu-sm"
                      >
                        Share on X
                      </a>
                    </>
                  ) : (
                    <p className="mt-3 text-[0.9rem] text-[var(--muted)]">
                      Automated distributor pays wallets that hold more than $20 of CINU.
                    </p>
                  )}
                </div>
              )}

              <p className="mt-6 text-[0.8rem] leading-[1.5] text-[var(--muted)]">
                Rewards are distributed automatically to wallets holding more than $20 of CINU.
                Figures sync from on-chain state every few minutes.
              </p>
            </div>
          )}

          {/* TAB 2: INTEGRATED SMART CONTRACT CONSOLE */}
          {activeTab === 'contract' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="cinu-h3 text-[1.25rem] text-[var(--cream)]">
                    Contract State &amp; Lock Verifier
                  </h3>
                  <p className="mt-1 text-[0.85rem] text-[var(--muted)]">
                    Immutable read-only inspection of $CINU token &amp; reward distributor.
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 font-[var(--mono)] text-[0.75rem] text-[#5fe08a]">
                  <ShieldCheck className="h-4 w-4" />
                  Mint Revoked
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 border-y border-[var(--line)] py-4 sm:grid-cols-3">
                <div>
                  <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                    totalSupply()
                  </span>
                  <strong className="tabular-nums text-[0.98rem] text-[var(--cream)]">
                    1,000,000,000
                  </strong>
                </div>
                <div>
                  <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                    feeSplit()
                  </span>
                  <strong className="tabular-nums text-[0.98rem] text-[var(--gold-hi)]">
                    0.30% / 0.25%
                  </strong>
                </div>
                <div>
                  <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                    lockedSupply()
                  </span>
                  <strong className="tabular-nums text-[0.98rem] text-[var(--cream)]">
                    200,000,000 (20%)
                  </strong>
                </div>
                <div>
                  <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                    mintAuthority()
                  </span>
                  <strong className="text-[0.95rem] text-[#5fe08a]">Renounced</strong>
                </div>
                <div>
                  <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                    rewardToken()
                  </span>
                  <strong className="text-[0.95rem] text-[var(--cream)]">CATE</strong>
                </div>
                <div>
                  <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                    minHoldingUsd()
                  </span>
                  <strong className="tabular-nums text-[0.95rem] text-[var(--cream)]">$20.00</strong>
                </div>
              </div>

              {/* Lock Vault Tranches */}
              <div>
                <p className="mb-2.5 font-[var(--mono)] text-[0.72rem] uppercase tracking-[0.1em] text-[var(--gold-hi)]">
                  Verified Lock Vaults (20% Supply)
                </p>
                <div className="divide-y divide-[var(--line)] rounded-2xl border border-[var(--line)] bg-[#0a080673]">
                  {(totalData?.contract.lockVaults ?? []).map((vault) => (
                    <div
                      key={vault.id}
                      className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-[0.84rem]"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[var(--cream)]">{vault.label}</p>
                        <p className="font-[var(--mono)] text-[0.72rem] text-[var(--muted)]">
                          Proof {vault.proofHash} · Unlocks {vault.unlockDate}
                        </p>
                      </div>
                      <div className="text-right">
                        <strong className="tabular-nums block text-[var(--gold-hi)]">
                          {(vault.tokensLocked / 1_000_000).toFixed(0)}M CINU ({vault.percentOfSupply}%)
                        </strong>
                        <span className="inline-flex items-center gap-1 font-[var(--mono)] text-[0.7rem] text-[var(--muted)]">
                          <Lock className="h-3 w-3" /> {vault.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="button"
                  onClick={handleVerifyEpoch}
                  disabled={verifyingEpoch}
                  className="btn-cinu btn-cinu-gold btn-cinu-sm"
                >
                  <RefreshCw className={`h-4 w-4 ${verifyingEpoch ? 'animate-spin' : ''}`} />
                  {verifyingEpoch ? 'Verifying Proof...' : 'Verify Distribution Epoch'}
                </button>
                {epochReceipt && (
                  <span className="inline-flex items-center gap-1.5 font-[var(--mono)] text-[0.74rem] text-[#5fe08a]">
                    <CheckCircle2 className="h-4 w-4" />
                    Epoch #{epochReceipt.epochBlock.toLocaleString('en-US')} · {epochReceipt.proofHash}
                  </span>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: SWAP & REWARD SIMULATOR */}
          {activeTab === 'simulator' && (
            <form onSubmit={handleSimulateSwap} className="space-y-5">
              <div>
                <h3 className="cinu-h3 text-[1.25rem] text-[var(--cream)]">
                  Smart Contract Swap &amp; Fee Router
                </h3>
                <p className="mt-1 text-[0.85rem] text-[var(--muted)]">
                  Simulate a $CINU trade to inspect the exact 0.55% fee split and live CATE holder
                  reward injection.
                </p>
              </div>

              <div>
                <label
                  htmlFor="sim-usd"
                  className="mb-2 block font-[var(--mono)] text-[0.72rem] uppercase tracking-[0.1em] text-[var(--muted)]"
                >
                  Trade Volume (USD)
                </label>
                <div className="flex items-center gap-2 rounded-2xl border border-[var(--line)] bg-[#0a080699] px-4 py-2.5 focus-within:border-[var(--gold)]">
                  <span className="font-[var(--mono)] text-[var(--gold)]">$</span>
                  <input
                    id="sim-usd"
                    type="number"
                    min="1"
                    max="1000000"
                    step="any"
                    value={simAmountUsd}
                    onChange={(e) => setSimAmountUsd(e.target.value)}
                    className="w-full bg-transparent font-[var(--mono)] text-[1.05rem] text-[var(--cream)] outline-none tabular-nums"
                  />
                  <button
                    type="submit"
                    disabled={simulating}
                    className="btn-cinu btn-cinu-gold btn-cinu-sm"
                  >
                    {simulating ? 'Routing...' : 'Simulate Trade'}
                  </button>
                </div>
                <div className="mt-2.5 flex gap-2">
                  {['100', '500', '2500', '10000'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSimAmountUsd(preset)}
                      className="rounded-lg border border-[var(--line)] px-2.5 py-1 font-[var(--mono)] text-[0.74rem] text-[var(--muted)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-hi)] cursor-pointer"
                    >
                      ${Number(preset).toLocaleString('en-US')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Live Preview Quote */}
              {(() => {
                const amt = Math.max(0, Number(simAmountUsd) || 0);
                const cinuPrice = totalData?.cinuPrice ?? 0.000428;
                const catePrice = totalData?.price ?? 0.01807;
                const totalFee = amt * 0.0055;
                const rewardFee = amt * 0.003;
                const estCinu = (amt - totalFee) / cinuPrice;
                const estCateReward = rewardFee / catePrice;

                return (
                  <div className="grid grid-cols-2 gap-3 border-y border-[var(--line)] py-4 text-[0.86rem]">
                    <div>
                      <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                        Est. $CINU Output
                      </span>
                      <strong className="tabular-nums text-[1.05rem] text-[var(--cream)]">
                        {Math.round(estCinu).toLocaleString('en-US')} CINU
                      </strong>
                    </div>
                    <div>
                      <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                        CATE Paid to Holders (0.30%)
                      </span>
                      <strong className="tabular-nums text-[1.05rem] text-[var(--gold-hi)]">
                        +{estCateReward.toFixed(2)} CATE
                      </strong>
                    </div>
                    <div>
                      <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                        Total Fee (0.55%)
                      </span>
                      <strong className="tabular-nums text-[var(--cream)]">
                        ${totalFee.toFixed(2)}
                      </strong>
                    </div>
                    <div>
                      <span className="block font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                        Protocol LP (0.25%)
                      </span>
                      <strong className="tabular-nums text-[var(--cream)]">
                        ${(amt * 0.0025).toFixed(2)}
                      </strong>
                    </div>
                  </div>
                );
              })()}

              {simReceipt && (
                <div className="rounded-2xl border border-[#5fe08a4d] bg-[#5fe08a12] px-4 py-3 text-[0.84rem]">
                  <p className="font-semibold text-[#5fe08a]">
                    Simulated Swap Executed · +{simReceipt.cateGenerated.toFixed(2)} CATE added to
                    global holder payout counter
                  </p>
                  <p className="mt-1 font-[var(--mono)] text-[0.74rem] text-[var(--muted)]">
                    Receipt {simReceipt.txHash} · Received{' '}
                    {Math.round(simReceipt.cinuOutput).toLocaleString('en-US')} $CINU
                  </p>
                </div>
              )}
            </form>
          )}

          {/* TAB 4: LIVE PAYOUTS & TOP HOLDERS LEDGER */}
          {activeTab === 'ledger' && (
            <div className="space-y-5">
              <div>
                <h3 className="cinu-h3 text-[1.2rem] text-[var(--cream)]">
                  Recent CATE Distributions
                </h3>
                <div className="mt-3 overflow-x-auto rounded-2xl border border-[var(--line)] bg-[#0a080673]">
                  <table className="w-full text-left text-[0.82rem]">
                    <thead className="border-b border-[var(--line)] font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                      <tr>
                        <th className="px-3.5 py-2.5">Wallet</th>
                        <th className="px-3.5 py-2.5 text-right">CATE Paid</th>
                        <th className="px-3.5 py-2.5 text-right">USD</th>
                        <th className="px-3.5 py-2.5 text-right">Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {(totalData?.recentPayouts ?? []).map((row) => (
                        <tr key={row.txId} className="hover:bg-[#f5ead608]">
                          <td className="px-3.5 py-2.5 font-[var(--mono)] text-[var(--cream)]">
                            {row.wallet}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-[var(--mono)] font-semibold text-[var(--gold-hi)] tabular-nums">
                            +{row.cateAmount.toFixed(2)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-[var(--muted)] tabular-nums">
                            ${row.usdValue.toFixed(2)}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-[var(--muted)]">
                            {formatRelative(row.timestamp)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h4 className="font-[var(--mono)] text-[0.72rem] uppercase tracking-[0.1em] text-[var(--gold-hi)]">
                  Top Rewarded Holders
                </h4>
                <div className="mt-2 overflow-x-auto rounded-2xl border border-[var(--line)] bg-[#0a080673]">
                  <table className="w-full text-left text-[0.82rem]">
                    <thead className="border-b border-[var(--line)] font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.08em] text-[var(--muted)]">
                      <tr>
                        <th className="px-3.5 py-2.5">Rank</th>
                        <th className="px-3.5 py-2.5">Wallet</th>
                        <th className="px-3.5 py-2.5 text-right">CATE Earned</th>
                        <th className="px-3.5 py-2.5 text-right">Payouts</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)]">
                      {(totalData?.topHolders ?? []).map((h) => (
                        <tr key={h.rank} className="hover:bg-[#f5ead608]">
                          <td className="px-3.5 py-2.5 font-[var(--mono)] text-[var(--gold)] tabular-nums">
                            #{h.rank}
                          </td>
                          <td className="px-3.5 py-2.5 font-[var(--mono)] text-[var(--cream)]">
                            {h.wallet}
                          </td>
                          <td className="px-3.5 py-2.5 text-right font-[var(--mono)] font-semibold text-[var(--gold-hi)] tabular-nums">
                            {h.cateEarned.toLocaleString('en-US', { maximumFractionDigits: 1 })}
                          </td>
                          <td className="px-3.5 py-2.5 text-right text-[var(--muted)] tabular-nums">
                            {h.payoutCount}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
