import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Copy, Download, Link2, Play, X } from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { MEME_ITEMS, type MemeItem } from '../data/memes';

interface MemeVaultPageProps {
  initialMemeId?: string;
  onBackHome: () => void;
}

type FilterType = 'all' | 'image' | 'clip' | 'film';

export function MemeVaultPage({ initialMemeId, onBackHome }: MemeVaultPageProps) {
  const [filter, setFilter] = useState<FilterType>('all');
  const [selectedMeme, setSelectedMeme] = useState<MemeItem | null>(null);
  const [copyMsg, setCopyMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialMemeId) {
      const found = MEME_ITEMS.find((m) => m.id === initialMemeId);
      if (found) setSelectedMeme(found);
    }
  }, [initialMemeId]);

  const filtered = useMemo(
    () => (filter === 'all' ? MEME_ITEMS : MEME_ITEMS.filter((m) => m.type === filter)),
    [filter]
  );

  const counts = useMemo(
    () => ({
      all: MEME_ITEMS.length,
      image: MEME_ITEMS.filter((m) => m.type === 'image').length,
      clip: MEME_ITEMS.filter((m) => m.type === 'clip').length,
      film: MEME_ITEMS.filter((m) => m.type === 'film').length,
    }),
    []
  );

  useEffect(() => {
    if (!selectedMeme) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedMeme(null);
      if (e.key === 'ArrowRight') {
        const idx = filtered.findIndex((m) => m.id === selectedMeme.id);
        setSelectedMeme(filtered[(idx + 1) % filtered.length]);
      }
      if (e.key === 'ArrowLeft') {
        const idx = filtered.findIndex((m) => m.id === selectedMeme.id);
        setSelectedMeme(filtered[(idx - 1 + filtered.length) % filtered.length]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedMeme, filtered]);

  const showTempCopy = (msg: string) => {
    setCopyMsg(msg);
    window.setTimeout(() => setCopyMsg(null), 1700);
  };

  const handleCopyImage = async (item: MemeItem) => {
    try {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.src = item.image;
      await new Promise((res, rej) => {
        img.onload = res;
        img.onerror = rej;
      });
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth || 800;
      canvas.height = img.naturalHeight || 800;
      canvas.getContext('2d')?.drawImage(img, 0, 0);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
      if (blob && navigator.clipboard && 'ClipboardItem' in window) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        showTempCopy('Image copied');
      } else {
        throw new Error('Unsupported');
      }
    } catch {
      showTempCopy('Copy not supported');
    }
  };

  const handleCopyLink = async (item: MemeItem) => {
    const url = `${window.location.origin}/memes#${item.id}`;
    try {
      await navigator.clipboard.writeText(url);
      showTempCopy('Link copied');
    } catch {
      showTempCopy('Not supported');
    }
  };

  return (
    <div className="min-h-screen bg-[var(--black)]">
      {/* Hero */}
      <section className="relative overflow-clip pb-8 pt-[clamp(130px,16vw,190px)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-[30%] left-1/2 aspect-square w-[min(1100px,120vw)] -translate-x-1/2"
          style={{ background: 'radial-gradient(closest-side, #f6b61729, transparent 70%)' }}
        />
        <div className="cinu-wrap relative">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <p className="eyebrow">
              <span className="eyebrow-dot" />
              Meme Vault
            </p>
            <button
              type="button"
              onClick={onBackHome}
              className="font-[var(--mono)] text-[0.76rem] uppercase tracking-[0.1em] text-[var(--muted)] transition-colors hover:text-[var(--gold-hi)] cursor-pointer"
            >
              ← Back to Cate Inu
            </button>
          </div>

          <h1 className="cinu-h1 mb-6 mt-3 text-[clamp(3.2rem,8.5vw,7.5rem)] leading-[0.9]">
            Take a meme.
            <br />
            <span className="gold-text">Pass it on.</span>
          </h1>
          <p className="cinu-lead max-w-[30em] text-[var(--muted)]">
            Every Cate Inu image, clip and film in one place. Download them, post them, make them
            yours.
          </p>

          <div
            role="tablist"
            aria-label="Filter memes"
            className="mt-10 flex flex-wrap gap-2"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'image', label: 'Images' },
                { id: 'clip', label: 'Clips' },
                { id: 'film', label: 'Films' },
              ] as const
            ).map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`inline-flex min-h-[46px] items-center gap-2.5 rounded-full border px-5 font-[var(--display)] text-[1rem] font-bold transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--gold)] bg-[var(--gold)] text-[var(--dark)]'
                      : 'border-[var(--line)] text-[var(--muted)] hover:border-[#f6b61780] hover:text-[var(--cream)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <i className="font-[var(--mono)] text-[0.72rem] font-normal not-italic opacity-70 tabular-nums">
                    {counts[tab.id]}
                  </i>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Wall Grid */}
      <section className="pb-[clamp(90px,12vw,160px)] pt-5">
        <div className="cinu-wrap">
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {filtered.map((item) => {
              const isWide = item.type === 'clip' || item.type === 'film';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedMeme(item)}
                  aria-label={`${item.title}, ${item.type}. Open`}
                  className={`group relative cursor-zoom-in overflow-hidden rounded-[18px] bg-[var(--ink)] text-left shadow-[0_0_0_1px_var(--line)] transition-all duration-300 hover:shadow-[0_0_0_2px_var(--gold),0_24px_60px_-24px_#f6b617bf] ${
                    isWide ? 'col-span-2 aspect-video' : 'aspect-square'
                  }`}
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {item.type !== 'image' && (
                    <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#0a0806a8] px-2.5 py-1 font-[var(--mono)] text-[0.68rem] tracking-[0.06em] text-[var(--cream)] backdrop-blur-md">
                      <Play className="h-2.5 w-2.5 fill-[var(--gold)] text-[var(--gold)]" />
                      {item.type === 'film' ? `Film · ${item.seconds}s` : `${item.seconds}s`}
                    </span>
                  )}

                  <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2.5 bg-gradient-to-t from-[#0a0806e6] via-[#0a080688] to-transparent px-3.5 pb-3 pt-9 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <strong className="font-[var(--display)] text-[1rem] font-bold leading-[1.15] tracking-[-0.02em] text-[var(--cream)]">
                      {item.title}
                    </strong>
                    <em className="font-[var(--mono)] text-[0.64rem] uppercase not-italic tracking-[0.12em] text-[var(--gold-hi)]">
                      {item.type}
                    </em>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {selectedMeme && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selectedMeme.title}
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedMeme(null);
          }}
          className="fixed inset-0 z-[80] grid grid-rows-[minmax(0,1fr)_auto] bg-[#060504f0] backdrop-blur-xl"
        >
          <button
            type="button"
            onClick={() => setSelectedMeme(null)}
            aria-label="Close lightbox"
            className="absolute right-4 top-4 z-[2] grid h-12 w-12 place-items-center rounded-full border border-[var(--line)] bg-[#0a080699] text-[var(--cream)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-hi)] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              const idx = filtered.findIndex((m) => m.id === selectedMeme.id);
              setSelectedMeme(filtered[(idx - 1 + filtered.length) % filtered.length]);
            }}
            aria-label="Previous meme"
            className="absolute left-4 top-[46%] z-[2] hidden h-12 w-12 place-items-center rounded-full border border-[var(--line)] bg-[#0a080699] text-[var(--cream)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-hi)] md:grid cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => {
              const idx = filtered.findIndex((m) => m.id === selectedMeme.id);
              setSelectedMeme(filtered[(idx + 1) % filtered.length]);
            }}
            aria-label="Next meme"
            className="absolute right-4 top-[46%] z-[2] hidden h-12 w-12 place-items-center rounded-full border border-[var(--line)] bg-[#0a080699] text-[var(--cream)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-hi)] md:grid cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div
            onClick={() => setSelectedMeme(null)}
            className="grid min-h-0 cursor-zoom-out place-items-center px-[clamp(14px,7vw,110px)] pb-2.5 pt-16"
          >
            <img
              src={selectedMeme.image}
              alt={selectedMeme.title}
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-h-full max-w-full cursor-default rounded-[18px] bg-black object-contain shadow-[0_0_0_1px_#f6b61738,0_40px_120px_-30px_#f6a01780]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-7 gap-y-4 px-[clamp(16px,4vw,44px)] pb-5 pt-3.5">
            <div className="min-w-0">
              <strong className="block font-[var(--display)] text-[clamp(1.2rem,2.2vw,1.7rem)] font-extrabold leading-[1.1] tracking-[-0.03em] text-[var(--cream)]">
                {selectedMeme.title}
              </strong>
              <span className="font-[var(--mono)] text-[0.72rem] tracking-[0.1em] text-[var(--muted)] tabular-nums">
                {filtered.findIndex((m) => m.id === selectedMeme.id) + 1} / {filtered.length} ·{' '}
                {selectedMeme.caption}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <a
                href={selectedMeme.image}
                download={`cinu-${selectedMeme.id}.jpg`}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-transparent px-4 text-[0.9rem] font-semibold text-[var(--dark)] transition-all hover:brightness-105"
                style={{
                  background: 'linear-gradient(180deg, #ffe489, var(--gold) 50%, #e39b0a)',
                }}
              >
                <Download className="h-4 w-4" />
                <span>Download</span>
              </a>
              <button
                type="button"
                onClick={() => handleCopyImage(selectedMeme)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[0.9rem] font-semibold text-[var(--cream)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-hi)] cursor-pointer"
              >
                <Copy className="h-4 w-4" />
                <span>{copyMsg === 'Image copied' ? 'Copied' : 'Copy Image'}</span>
              </button>
              <button
                type="button"
                onClick={() => handleCopyLink(selectedMeme)}
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[0.9rem] font-semibold text-[var(--cream)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-hi)] cursor-pointer"
              >
                <Link2 className="h-4 w-4" />
                <span>{copyMsg === 'Link copied' ? 'Link copied' : 'Copy Link'}</span>
              </button>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                  `${selectedMeme.title} ${SITE_CONFIG.ticker}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[0.9rem] font-semibold text-[var(--cream)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-hi)]"
              >
                <span>Share on X</span>
              </a>
              <a
                href={SITE_CONFIG.telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[var(--line)] px-4 text-[0.9rem] font-semibold text-[var(--cream)] transition-colors hover:border-[var(--gold)] hover:text-[var(--gold-hi)]"
              >
                <span>Telegram</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
