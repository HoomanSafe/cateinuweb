import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../config/assets';

const MEET_STEPS = [
  {
    no: '01',
    titleLine1: 'Cool head.',
    titleLine2: 'Warm heart.',
    body: 'Green day or red day, CINU keeps the same easy smile. He is small, he is fluffy and he is not worried.',
    image: ASSETS.meetCalm,
    alt: 'CINU sitting calmly and holding a small golden heart',
  },
  {
    no: '02',
    titleLine1: 'Loyal to',
    titleLine2: 'his pack.',
    body: 'He sticks close to his people and to big brother CATE. Once you are in, you are family.',
    image: ASSETS.storyPiggyback,
    alt: 'CINU hugging his big brother CATE',
  },
  {
    no: '03',
    titleLine1: 'Always',
    titleLine2: 'looking ahead.',
    body: 'CINU never looks back at yesterday. He is already facing whatever comes next.',
    image: ASSETS.memeDiamond,
    alt: 'CINU looking ahead with diamond paws',
  },
];

export function MeetSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStep, setActiveStep] = useState(0);
  const [manualLock, setManualLock] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (manualLock) return;
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const totalScroll = Math.max(1, el.offsetHeight - window.innerHeight);
      const progress = Math.min(1, Math.max(0, -rect.top / totalScroll));
      const idx = Math.min(MEET_STEPS.length - 1, Math.floor(progress * MEET_STEPS.length));
      setActiveStep(idx);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [manualLock]);

  const handleSelectStep = (idx: number) => {
    setManualLock(true);
    setActiveStep(idx);
    window.setTimeout(() => setManualLock(false), 3000);
  };

  return (
    <section
      ref={sectionRef}
      id="meet"
      className="relative bg-[var(--black)] lg:min-h-[220vh]"
    >
      <div className="mx-auto grid min-h-[100svh] max-w-[1400px] grid-cols-1 items-center gap-[4vw] overflow-clip px-[var(--gutter)] pb-12 pt-24 lg:sticky lg:top-0 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Left Steps */}
        <div className="relative z-[2]">
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            Meet Cate Inu
          </p>

          <div className="relative mt-6 min-h-[260px] sm:min-h-[320px]">
            {MEET_STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <article
                  key={step.no}
                  aria-hidden={!isActive}
                  className={`transition-all duration-500 ${
                    isActive
                      ? 'relative opacity-100 translate-y-0 visible'
                      : 'pointer-events-none invisible absolute inset-0 translate-y-6 opacity-0'
                  }`}
                >
                  <span className="font-[var(--mono)] text-[0.8rem] tracking-[0.14em] text-[var(--gold)]">
                    {step.no}
                  </span>
                  <h2 className="cinu-h2 mb-5 mt-3 text-[clamp(2.3rem,5vw,4.6rem)]">
                    {step.titleLine1}
                    <br />
                    {step.titleLine2}
                  </h2>
                  <p className="max-w-[26em] text-[clamp(1.05rem,1.35vw,1.25rem)] text-[var(--muted)]">
                    {step.body}
                  </p>
                </article>
              );
            })}
          </div>

          {/* Interactive Step Progress Controls */}
          <div className="mt-7 flex items-center gap-2.5">
            {MEET_STEPS.map((step, idx) => (
              <button
                key={step.no}
                type="button"
                onClick={() => handleSelectStep(idx)}
                aria-label={`Show ${step.no}: ${step.titleLine1}`}
                className="group py-2 cursor-pointer"
              >
                <span
                  className={`block h-[3px] w-11 rounded-[2px] transition-all duration-300 ${
                    activeStep === idx
                      ? 'bg-[var(--gold)] shadow-[0_0_12px_rgba(246,182,23,0.65)]'
                      : idx < activeStep
                        ? 'bg-[var(--gold)] opacity-70'
                        : 'bg-[#f5ead629] group-hover:bg-[#f5ead659]'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Right Character Stage */}
        <div className="relative aspect-square w-[min(100%,64svh,580px)] justify-self-center">
          {/* Orbital Rings */}
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 aspect-square w-[118%] -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                'radial-gradient(closest-side, #f6b61733, #f6b6170f 55%, transparent 72%)',
            }}
          >
            <div className="absolute inset-[14%] rounded-full border border-[#f6b61729]" />
            <div className="orbital-dashed absolute inset-[27%] rounded-full border border-dashed border-[#f6b61733]" />
          </div>

          {/* Floor Glow */}
          <div
            aria-hidden="true"
            className="absolute bottom-0 left-1/2 aspect-[5] w-[84%] -translate-x-1/2 blur-[5px]"
            style={{
              background: 'radial-gradient(closest-side, #ffd66e6b, #f6b6171f 60%, transparent)',
            }}
          />

          {/* Character Views */}
          <div className="absolute inset-4 overflow-hidden rounded-[32px]">
            {MEET_STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={step.no}
                  className={`absolute inset-0 transition-all duration-700 ${
                    isActive
                      ? 'opacity-100 scale-100 blur-0'
                      : 'pointer-events-none opacity-0 scale-95 blur-[8px]'
                  }`}
                >
                  <img
                    src={step.image}
                    alt={step.alt}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'radial-gradient(circle at 50% 48%, transparent 52%, rgba(10, 8, 6, 0.85) 95%)',
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
