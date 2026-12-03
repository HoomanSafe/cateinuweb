import { ASSETS } from '../config/assets';
import { SITE_CONFIG } from '../config/site';

interface CommunitySectionProps {
  onOpenChartModal: () => void;
}

export function CommunitySection({ onOpenChartModal }: CommunitySectionProps) {
  return (
    <section
      id="community"
      className="theme-orange overflow-clip pt-[clamp(80px,11vw,150px)]"
    >
      <div className="cinu-wrap grid grid-cols-1 items-end gap-[4vw] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)]">
        <div className="pb-[clamp(80px,11vw,150px)]">
          <p className="eyebrow dark">
            <span className="eyebrow-dot" />
            Community
          </p>
          <h2 className="cinu-h2 mb-11 mt-4 text-[var(--dark)]">
            Cat people.
            <br />
            Dog people.
            <br />
            Same chat.
          </h2>

          <div className="grid max-w-[620px] gap-3">
            {/* X Card */}
            <a
              href={SITE_CONFIG.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-5 rounded-[22px] bg-[var(--dark)] px-6 py-5 text-[var(--cream)] shadow-[0_16px_40px_-22px_#280e00cc] transition-all duration-500 hover:translate-x-2 hover:bg-[var(--black)] hover:shadow-[0_22px_50px_-20px_#280e00f2]"
            >
              <svg viewBox="0 0 24 24" className="h-[30px] w-[30px] flex-none fill-[var(--gold)]" aria-hidden="true">
                <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" />
              </svg>
              <span className="flex min-w-0 flex-1 flex-col">
                <strong className="font-[var(--display)] text-[clamp(1.4rem,2.4vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.03em]">
                  X
                </strong>
                <em className="truncate font-[var(--mono)] text-[0.8rem] not-italic text-[var(--muted)]">
                  {SITE_CONFIG.xHandle}
                </em>
              </span>
              <span
                aria-hidden="true"
                className="relative h-[46px] w-[46px] flex-none rounded-full bg-[var(--gold)] transition-transform duration-500 group-hover:rotate-45 group-hover:scale-105"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="absolute inset-0 m-auto h-5 w-5 fill-none stroke-[var(--dark)] stroke-[2.4]"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
              </span>
            </a>

            {/* Telegram Card */}
            <a
              href={SITE_CONFIG.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-5 rounded-[22px] bg-[var(--dark)] px-6 py-5 text-[var(--cream)] shadow-[0_16px_40px_-22px_#280e00cc] transition-all duration-500 hover:translate-x-2 hover:bg-[var(--black)] hover:shadow-[0_22px_50px_-20px_#280e00f2]"
            >
              <svg viewBox="0 0 24 24" className="h-[30px] w-[30px] flex-none fill-[var(--gold)]" aria-hidden="true">
                <path d="M21.94 4.3 18.7 19.6c-.24 1.08-.88 1.35-1.78.84l-4.93-3.63-2.38 2.29c-.26.26-.48.48-.99.48l.35-5.02L18.1 6.3c.4-.35-.09-.55-.62-.2L6.2 13.2l-4.86-1.52c-1.06-.33-1.08-1.06.22-1.56L20.57 2.8c.88-.33 1.65.2 1.37 1.5z" />
              </svg>
              <span className="flex min-w-0 flex-1 flex-col">
                <strong className="font-[var(--display)] text-[clamp(1.4rem,2.4vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.03em]">
                  Telegram
                </strong>
                <em className="truncate font-[var(--mono)] text-[0.8rem] not-italic text-[var(--muted)]">
                  {SITE_CONFIG.telegramHandle}
                </em>
              </span>
              <span
                aria-hidden="true"
                className="relative h-[46px] w-[46px] flex-none rounded-full bg-[var(--gold)] transition-transform duration-500 group-hover:rotate-45 group-hover:scale-105"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="absolute inset-0 m-auto h-5 w-5 fill-none stroke-[var(--dark)] stroke-[2.4]"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
              </span>
            </a>

            {/* Live Chart Card */}
            <button
              type="button"
              onClick={onOpenChartModal}
              className="group flex w-full cursor-pointer items-center gap-5 rounded-[22px] bg-[var(--dark)] px-6 py-5 text-left text-[var(--cream)] shadow-[0_16px_40px_-22px_#280e00cc] transition-all duration-500 hover:translate-x-2 hover:bg-[var(--black)] hover:shadow-[0_22px_50px_-20px_#280e00f2]"
            >
              <svg viewBox="0 0 24 24" className="h-[30px] w-[30px] flex-none fill-[var(--gold)]" aria-hidden="true">
                <path d="M3 20h18v1.5H3zM5 11h3v7H5zm5.5-5h3v12h-3zM16 8.5h3V18h-3z" />
              </svg>
              <span className="flex min-w-0 flex-1 flex-col">
                <strong className="font-[var(--display)] text-[clamp(1.4rem,2.4vw,2rem)] font-extrabold leading-[1.1] tracking-[-0.03em]">
                  Live Market Chart
                </strong>
                <em className="truncate font-[var(--mono)] text-[0.8rem] not-italic text-[var(--muted)]">
                  CINU / CATE pool telemetry
                </em>
              </span>
              <span
                aria-hidden="true"
                className="relative h-[46px] w-[46px] flex-none rounded-full bg-[var(--gold)] transition-transform duration-500 group-hover:rotate-45 group-hover:scale-105"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="absolute inset-0 m-auto h-5 w-5 fill-none stroke-[var(--dark)] stroke-[2.4]"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M7 17 17 7M9 7h8v8" />
                </svg>
              </span>
            </button>
          </div>
        </div>

        {/* Right Sitting Cat */}
        <div
          aria-hidden="true"
          className="relative mb-9 w-[min(100%,420px)] justify-self-center"
        >
          <div className="overflow-hidden rounded-[32px] shadow-[0_30px_70px_-20px_rgba(26,15,4,0.45)]">
            <img
              src={ASSETS.meetCalm}
              alt=""
              referrerPolicy="no-referrer"
              className="aspect-square w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
