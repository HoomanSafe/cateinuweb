import { ASSETS } from '../config/assets';

export function StorySection() {
  return (
    <section
      id="story"
      className="relative py-[clamp(90px,13vw,180px)]"
      style={{
        background:
          'linear-gradient(180deg, var(--black), var(--panel) 30%, var(--panel) 70%, var(--black))',
      }}
    >
      <div className="cinu-wrap grid grid-cols-1 items-center gap-[clamp(32px,6vw,96px)] lg:grid-cols-2">
        <figure className="relative aspect-square overflow-hidden rounded-[28px] shadow-[0_0_0_1px_#f6b61738,0_40px_120px_-30px_#f6961766]">
          <img
            src={ASSETS.storyPiggyback}
            alt="CINU riding on the shoulders of his big brother CATE"
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.04]"
          />
        </figure>

        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            The story
          </p>
          <h2 className="cinu-h2 mb-7 mt-4">
            Born from
            <br />
            two legends.
          </h2>
          <p className="cinu-lead text-[var(--muted)]">
            Take <strong className="font-semibold text-[var(--cream)]">Inu</strong>, the Shiba
            meme that started it all. Cross it with{' '}
            <strong className="font-semibold text-[var(--cream)]">CATE</strong>, the cat behind a
            multi-million memecoin. What comes out is CINU.
          </p>
          <p className="mt-4 text-[var(--muted)]">
            Cate Inu was made as the pair coin to CATE, a little brother with his own face and his
            own coin.
          </p>
          <p className="mt-7 font-[var(--display)] text-[clamp(1.4rem,2.3vw,2rem)] font-bold leading-[1.15] tracking-[-0.025em] text-[var(--cream)]">
            For Inu lovers. For CATE lovers.{' '}
            <span className="gold-text">CINU is for both.</span>
          </p>

          <ul className="mt-10 grid grid-cols-3 border-t border-[var(--line)]">
            <li className="flex flex-col gap-1.5 pr-4 pt-5">
              <span className="font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.12em] text-[var(--muted)]">
                Pair coin
              </span>
              <strong className="font-[var(--display)] text-[clamp(1rem,1.6vw,1.3rem)] font-bold tracking-[-0.02em] text-[var(--gold-hi)]">
                CATE × CINU
              </strong>
            </li>
            <li className="flex flex-col gap-1.5 pr-4 pt-5">
              <span className="font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.12em] text-[var(--muted)]">
                Main pool
              </span>
              <strong className="font-[var(--display)] text-[clamp(1rem,1.6vw,1.3rem)] font-bold tracking-[-0.02em] text-[var(--gold-hi)]">
                CINU / CATE
              </strong>
            </li>
            <li className="flex flex-col gap-1.5 pr-4 pt-5">
              <span className="font-[var(--mono)] text-[0.68rem] uppercase tracking-[0.12em] text-[var(--muted)]">
                Launch
              </span>
              <strong className="font-[var(--display)] text-[clamp(1rem,1.6vw,1.3rem)] font-bold tracking-[-0.02em] text-[var(--gold-hi)]">
                Fair Launch
              </strong>
            </li>
          </ul>
        </div>
      </div>
    </section>
  );
}
