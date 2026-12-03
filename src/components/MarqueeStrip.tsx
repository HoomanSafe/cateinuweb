import { ASSETS } from '../config/assets';

const ITEMS = ['Half cat', 'Half inu', 'Cate Inu', 'CATE × INU'];

export function MarqueeStrip() {
  return (
    <div
      className="marquee-strip relative z-[2] overflow-hidden bg-[var(--orange)] py-5 text-[var(--dark)]"
      aria-hidden="true"
    >
      <div className="marquee-animate flex w-max items-center gap-[34px] will-change-transform">
        {[0, 1, 2].map((repeatIdx) =>
          ITEMS.map((text, itemIdx) => (
            <div key={`${repeatIdx}-${itemIdx}`} className="flex items-center gap-[34px]">
              <span className="whitespace-nowrap font-[var(--display)] text-[clamp(1.4rem,2.6vw,2.2rem)] font-extrabold uppercase tracking-[-0.03em]">
                {text}
              </span>
              <img
                src={ASSETS.coinEmblem}
                alt=""
                referrerPolicy="no-referrer"
                className="h-[26px] w-[26px] flex-none rounded-full object-cover shadow-sm"
              />
            </div>
          ))
        )}
      </div>
    </div>
  );
}
