import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../config/assets';
import { SITE_CONFIG } from '../config/site';

export function FilmSection() {
  const [isPlaying, setIsPlaying] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);

  // Clean interactive animated film canvas when playing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !isPlaying) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = ASSETS.filmPoster;

    const coinImg = new Image();
    coinImg.crossOrigin = 'anonymous';
    coinImg.src = ASSETS.coinEmblem;

    let raf = 0;
    const start = performance.now();
    const particles = Array.from({ length: 28 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      speed: 0.08 + Math.random() * 0.16,
      size: 16 + (i % 5) * 6,
      phase: Math.random() * Math.PI * 2,
    }));

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Slow cinematic Ken Burns zoom on film poster
      const scale = 1.04 + Math.sin(t * 0.4) * 0.04;
      const dw = w * scale;
      const dh = h * scale;
      const dx = (w - dw) / 2 + Math.sin(t * 0.3) * 14;
      const dy = (h - dh) / 2;
      if (img.complete) {
        ctx.drawImage(img, dx, dy, dw, dh);
      }

      // Golden light sweep
      const grad = ctx.createRadialGradient(
        w * (0.5 + Math.sin(t * 0.6) * 0.25),
        h * 0.25,
        20,
        w * 0.5,
        h * 0.4,
        w * 0.65
      );
      grad.addColorStop(0, 'rgba(255, 220, 122, 0.24)');
      grad.addColorStop(1, 'rgba(10, 8, 6, 0.35)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Floating gold coins
      for (const p of particles) {
        const py = ((p.y + t * p.speed) % 1.15) - 0.1;
        const px = p.x * w + Math.sin(t * 1.5 + p.phase) * 24;
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.translate(px, py * h);
        ctx.rotate(t * 1.2 + p.phase);
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.clip();
        if (coinImg.complete) {
          ctx.drawImage(coinImg, -p.size / 2, -p.size / 2, p.size, p.size);
        }
        ctx.restore();
      }

      // Subtle cinema vignette & progress bar
      const progress = Math.min(1, (t % 40) / 40);
      ctx.fillStyle = 'rgba(245, 234, 214, 0.22)';
      ctx.fillRect(28, h - 18, w - 56, 4);
      ctx.fillStyle = '#f6b617';
      ctx.fillRect(28, h - 18, (w - 56) * progress, 4);

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying]);

  const togglePlay = () => {
    if (isPlaying) {
      setIsPlaying(false);
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
        audioCtxRef.current = null;
      }
      return;
    }

    setIsPlaying(true);
    // Synthesize warm lo-fi chime motif when user clicks Play with sound
    try {
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioContextClass();
      audioCtxRef.current = ctx;
      const notes = [261.63, 329.63, 392.0, 523.25, 392.0, 329.63];
      let step = 0;
      const playNote = () => {
        if (ctx.state === 'closed') return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = notes[step % notes.length];
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 0.04);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.6);
        step += 1;
      };
      playNote();
      timerRef.current = window.setInterval(playNote, 650);
    } catch {
      // AudioContext blocked or unsupported; visual playback continues
    }
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close().catch(() => {});
    };
  }, []);

  const shareText = encodeURIComponent(`Best of ${SITE_CONFIG.ticker}`);
  const shareUrl = encodeURIComponent(typeof window !== 'undefined' ? window.location.href : 'https://cateinu.fun/');

  return (
    <section id="film" className="overflow-clip bg-[var(--black)] pb-[clamp(70px,9vw,130px)] pt-[clamp(84px,10vw,150px)]">
      <div className="cinu-wrap mb-[clamp(28px,4vw,56px)] flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <div>
          <p className="eyebrow">
            <span className="eyebrow-dot" />
            The film
          </p>
          <h2 className="cinu-h2 mt-4">Best of CINU.</h2>
        </div>
        <p className="cinu-lead max-w-[20em] text-[var(--muted)]">
          Forty seconds of his finest work. Turn the sound on.
        </p>
      </div>

      <div className="relative mx-auto aspect-video w-[calc(100%-2*var(--gutter))] max-w-[1400px] overflow-hidden rounded-[22px] bg-black shadow-[0_0_0_1px_#f6b61747,0_60px_160px_-50px_#f6a0178c] md:rounded-[28px]">
        <img
          src={ASSETS.filmPoster}
          alt="Best of CINU showcase frame"
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover transition-opacity duration-500 ${
            isPlaying ? 'opacity-0' : 'opacity-100'
          }`}
        />
        <canvas
          ref={canvasRef}
          width={1280}
          height={720}
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
            isPlaying ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        />

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? 'Pause Best of CINU' : 'Play Best of CINU with sound'}
          className={`group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-[18px] transition-opacity duration-400 ${
            isPlaying ? 'opacity-0 hover:opacity-100 bg-black/30' : 'opacity-100'
          }`}
          style={
            !isPlaying
              ? {
                  background:
                    'radial-gradient(60% 60%, #0a080659, #0a080600 70%), linear-gradient(transparent 55%, #0a080699)',
                }
              : undefined
          }
        >
          <span
            className="grid aspect-square w-[clamp(72px,9vw,112px)] place-items-center rounded-full transition-all duration-500 group-hover:scale-[1.08]"
            style={{
              background: 'linear-gradient(180deg, #ffe489, var(--gold) 50%, #e39b0a)',
              boxShadow:
                'inset 0 1px #ffffffa6, 0 0 0 10px #f6b61729, 0 20px 60px -10px #f6b617cc',
            }}
          >
            {isPlaying ? (
              <svg viewBox="0 0 24 24" className="w-[34%] fill-[var(--dark)]" aria-hidden="true">
                <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" className="ml-[6%] w-[38%] fill-[var(--dark)]" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </span>
          <span className="font-[var(--mono)] text-[0.74rem] uppercase tracking-[0.14em] text-[var(--cream)] drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
            {isPlaying ? 'Playing · Click to pause' : 'Play with sound'}
          </span>
        </button>
      </div>

      <div className="mt-[clamp(24px,3vw,40px)] flex flex-wrap justify-center gap-3 px-[var(--gutter)]">
        <a
          href={ASSETS.filmPoster}
          download="cinu-bestof.jpg"
          className="btn-cinu btn-cinu-ghost"
        >
          Download
        </a>
        <a
          href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-cinu btn-cinu-ghost"
        >
          Share on X
        </a>
        <a
          href={`https://t.me/share/url?url=${shareUrl}&text=${shareText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-cinu btn-cinu-ghost"
        >
          Share on Telegram
        </a>
      </div>
    </section>
  );
}
