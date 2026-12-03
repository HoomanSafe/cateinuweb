import { ASSETS } from '../config/assets';
import { SITE_CONFIG } from '../config/site';

interface BuySectionProps {
  onOpenBuyModal: () => void;
}

const BUY_STEPS = [
  {
    no: '01',
    title: 'Get a wallet',
    desc: 'Install a compatible Web3 wallet and write the recovery phrase down somewhere safe.',
  },
  {
    no: '02',
    title: 'Fund your wallet',
    desc: 'Add funds from an exchange or on-ramp to your wallet. Keep a little extra for network fees.',
  },
  {
    no: '03',
    title: 'Swap for $CINU',
    desc: 'Open the swap interface, paste the contract address and swap. Always check the address first.',
    actionLabel: 'Open Swap',
    actionType: 'swap' as const,
  },
  {
    no: '04',
    title: 'Hold on tight',
    desc: 'Carry your coins home like CINU does. Then come and say hi in the Telegram.',
    actionLabel: 'Join Telegram',
    actionType: 'telegram' as const,
  },
];

export function BuySection({ onOpenBuyModal }: BuySectionProps) {
  const handleCardMove = (e: React.PointerEvent<HTMLLIElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  return (
    <section id="buy" className="bg-[var(--black)] py-[clamp(90px,12vw,170px)]">
      <div className="cinu-wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="eyebrow">
              <span className="eyebrow-dot" />
              How to buy
            </p>
            <h2 className="cinu-h2 mt-4">
              Four steps.
              <br />
              Then hold on.
            </h2>
          </div>

          <div
            aria-hidden="true"
            className="relative z-[2] -mb-6 w-[clamp(140px,18vw,220px)] flex-none overflow-hidden rounded-3xl"
            style={{ filter: 'drop-shadow(0 0 50px #f6b61733)' }}
          >
            <img
              src={ASSETS.heroMascot}
              alt=""
              referrerPolicy="no-referrer"
              className="aspect-square w-full object-cover"
            />
          </div>
        </div>

        <ol className="mt-10 grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {BUY_STEPS.map((step) => (
            <li
              key={step.no}
              onPointerMove={handleCardMove}
              className="step-card"
            >
              <span className="font-[var(--mono)] text-[0.8rem] tracking-[0.14em] text-[var(--gold)]">
                {step.no}
              </span>
              <h3 className="cinu-h3 mb-3 mt-10 text-[var(--cream)]">{step.title}</h3>
              <p className="text-[0.96rem] text-[var(--muted)]">{step.desc}</p>
              {step.actionType === 'swap' && (
                <button
                  type="button"
                  onClick={onOpenBuyModal}
                  className="text-link-cinu"
                >
                  {step.actionLabel}
                </button>
              )}
              {step.actionType === 'telegram' && (
                <a
                  href={SITE_CONFIG.telegramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-link-cinu"
                >
                  {step.actionLabel}
                </a>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
