import { MEME_ITEMS } from '../data/memes';

interface VaultPreviewProps {
  onOpenVault: (memeId?: string) => void;
}

export function VaultPreview({ onOpenVault }: VaultPreviewProps) {
  const rowOne = MEME_ITEMS.slice(0, 6);
  const rowTwo = MEME_ITEMS.slice(6, 12);

  return (
    <section
      id="memes"
      className="overflow-clip py-[clamp(90px,12vw,170px)]"
      style={{
        background: 'linear-gradient(180deg, var(--black), var(--panel) 45%, var(--black))',
      }}
    >
      <div className="cinu-wrap mb-[clamp(36px,5vw,72px)] flex flex-wrap items-end justify-between gap-x-14 gap-y-7">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            Meme Vault
          </p>
          <h2 className="cinu-h2 mt-4">
            Take a meme.
            <br />
            Pass it on.
          </h2>
        </div>
        <div className="max-w-[26em]">
          <p className="cinu-lead mb-5 text-[var(--muted)]">
            <span className="font-semibold text-[var(--gold-hi)]">{MEME_ITEMS.length}</span>{' '}
            curated images and clips, free to download and post wherever you like.
          </p>
          <button
            type="button"
            onClick={() => onOpenVault()}
            className="btn-cinu btn-cinu-gold"
          >
            Open the Meme Vault
          </button>
        </div>
      </div>

      {/* Dual Tilted Marquee Rows */}
      <div className="vault-row-hover grid -rotate-[2.2deg] scale-[1.04] gap-3.5">
        {/* Row 1 */}
        <div className="vault-animate-left flex w-max gap-3.5 pr-3.5 will-change-transform">
          {[0, 1].map((dup) =>
            rowOne.map((item) => (
              <button
                key={`r1-${dup}-${item.id}`}
                type="button"
                tabIndex={dup === 1 ? -1 : 0}
                aria-hidden={dup === 1 ? true : undefined}
                aria-label={item.title}
                onClick={() => onOpenVault(item.id)}
                className={`group relative h-[clamp(150px,19vw,250px)] flex-none cursor-pointer overflow-hidden rounded-[18px] bg-[var(--ink)] shadow-[0_0_0_1px_var(--line)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_2px_var(--gold),0_20px_50px_-20px_#f6b617b3] ${
                  item.type === 'clip' || item.type === 'film' ? 'aspect-video' : 'aspect-square'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a0806e6] via-[#0a080688] to-transparent px-3.5 pb-2.5 pt-8 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <strong className="block font-[var(--display)] text-[0.95rem] font-bold text-[var(--cream)]">
                    {item.title}
                  </strong>
                </span>
              </button>
            ))
          )}
        </div>

        {/* Row 2 */}
        <div className="-ml-[12vw] vault-animate-right flex w-max gap-3.5 pr-3.5 will-change-transform">
          {[0, 1].map((dup) =>
            rowTwo.map((item) => (
              <button
                key={`r2-${dup}-${item.id}`}
                type="button"
                tabIndex={dup === 1 ? -1 : 0}
                aria-hidden={dup === 1 ? true : undefined}
                aria-label={item.title}
                onClick={() => onOpenVault(item.id)}
                className={`group relative h-[clamp(150px,19vw,250px)] flex-none cursor-pointer overflow-hidden rounded-[18px] bg-[var(--ink)] shadow-[0_0_0_1px_var(--line)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_0_0_2px_var(--gold),0_20px_50px_-20px_#f6b617b3] ${
                  item.type === 'clip' || item.type === 'film' ? 'aspect-video' : 'aspect-square'
                }`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0a0806e6] via-[#0a080688] to-transparent px-3.5 pb-2.5 pt-8 text-left opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <strong className="block font-[var(--display)] text-[0.95rem] font-bold text-[var(--cream)]">
                    {item.title}
                  </strong>
                </span>
              </button>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
