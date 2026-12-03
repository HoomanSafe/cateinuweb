import { useEffect, useRef, useState } from 'react';
import { ASSETS } from '../config/assets';
import { SITE_CONFIG } from '../config/site';
import { useCoinBurst } from './CoinBurstContext';
import { CopyAddressBar } from './CopyAddressBar';

interface HeroSectionProps {
  onOpenBuyModal: () => void;
  onOpenChartModal: () => void;
}

const FLOATING_COINS = [
  { depth: 0.7, x: '1%', y: '9%', s: '60px', r: '-18deg', b: '0px', rx: '18deg', rz: '-14deg', d: '9s' },
  { depth: 0.35, x: '88%', y: '5%', s: '40px', r: '22deg', b: '2px', rx: '-22deg', rz: '20deg', d: '13s' },
  { depth: 1.6, x: '89%', y: '60%', s: '110px', r: '14deg', b: '4px', rx: '14deg', rz: '10deg', d: '11s' },
  { depth: 0.25, x: '9%', y: '70%', s: '34px', r: '-30deg', b: '2px', rx: '-16deg', rz: '-24deg', d: '15s' },
  { depth: 0.55, x: '73%', y: '88%', s: '50px', r: '40deg', b: '0.5px', rx: '24deg', rz: '28deg', d: '10s' },
  { depth: 1.3, x: '-3%', y: '88%', s: '88px', r: '8deg', b: '4px', rx: '-12deg', rz: '6deg', d: '14s' },
];

const RIM_SLICES = Array.from({ length: 9 }, (_, i) => (i / 8 - 0.5).toFixed(3));

export function HeroSection({ onOpenBuyModal, onOpenChartModal }: HeroSectionProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const coinsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const catWrapRef = useRef<HTMLDivElement>(null);
  const [bouncing, setBouncing] = useState(false);
  const { triggerBurst } = useCoinBurst();

  // WebGL volumetric gold spotlight & floating dust particles
  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });
    if (!gl) return;

    const vertSrc = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
    const fragSrc = `
      precision highp float;
      uniform vec2 uRes;
      uniform float uT;
      uniform vec2 uFocus;
      uniform vec2 uMouse;
      uniform float uIn;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float noise(vec2 p){
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
      }
      float fbm(vec2 p){
        float a = 0.5, s = 0.0;
        for (int i = 0; i < 4; i++){ s += a * noise(p); p = p * 2.03 + 11.7; a *= 0.5; }
        return s;
      }
      float dust(vec2 uv, float scale, float speed, float seed){
        vec2 g = uv * scale;
        g.y -= uT * speed;
        g.x += sin(uT * 0.12 + g.y * 0.7 + seed) * 0.25;
        vec2 id = floor(g);
        vec2 f = fract(g) - 0.5;
        float h = hash(id + seed);
        vec2 o = (vec2(hash(id + seed + 1.3), hash(id + seed + 7.1)) - 0.5) * 0.7;
        float r = 0.03 + 0.07 * h;
        float tw = 0.45 + 0.55 * sin(uT * (0.8 + h * 2.2) + h * 40.0);
        return smoothstep(r, 0.0, length(f - o)) * tw * step(0.5, h);
      }
      void main(){
        vec2 uv = gl_FragCoord.xy / uRes;
        float asp = uRes.x / uRes.y;
        vec2 p = vec2((uv.x - uFocus.x) * asp, uv.y);
        float d = 1.2 - uv.y;
        float halfW = 0.05 + d * 0.36;
        float cone = smoothstep(halfW, halfW * 0.1, abs(p.x));
        float haze = fbm(vec2(p.x * 2.6, uv.y * 1.8 - uT * 0.045) + fbm(p * 1.7 + uT * 0.025) * 0.9);
        float fall = smoothstep(uFocus.y - 0.12, 1.0, uv.y) * 0.75 + 0.25;
        float beam = cone * (0.3 + 0.7 * haze) * fall;
        vec2 q = vec2(p.x, (uv.y - uFocus.y) * 2.6);
        float pool = exp(-dot(q, q) * 5.0);
        vec2 m = vec2((uv.x - uMouse.x) * asp, uv.y - uMouse.y);
        float near = exp(-dot(m, m) * 9.0);
        vec2 dp = vec2(uv.x * asp, uv.y);
        float sp = dust(dp, 9.0, 0.035, 0.0) + dust(dp, 16.0, 0.02, 3.7) * 0.7 + dust(dp, 26.0, 0.012, 9.2) * 0.45;
        float lit = clamp(cone * 0.9 + near * 0.7 + 0.12, 0.0, 1.0);
        vec3 gold = vec3(1.0, 0.72, 0.2);
        vec3 col = vec3(0.039, 0.031, 0.024);
        col += gold * beam * 0.17 * uIn;
        col += gold * pool * 0.1 * uIn;
        col += vec3(1.0, 0.82, 0.45) * sp * lit * 0.85 * uIn;
        vec2 vg = uv - 0.5;
        col *= 1.0 - dot(vg, vg) * 0.55;
        col += (hash(gl_FragCoord.xy + fract(uT) * 91.0) - 0.5) / 160.0;
        gl_FragColor = vec4(max(col, 0.0), 1.0);
      }
    `;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vertSrc));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fragSrc));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const locP = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(locP);
    gl.vertexAttribPointer(locP, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'uRes');
    const uT = gl.getUniformLocation(prog, 'uT');
    const uFocus = gl.getUniformLocation(prog, 'uFocus');
    const uMouse = gl.getUniformLocation(prog, 'uMouse');
    const uIn = gl.getUniformLocation(prog, 'uIn');

    const state = { mx: 0.5, my: 0.5, tx: 0.5, ty: 0.5, intro: reduced ? 1 : 0 };
    let isVisible = true;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(2, Math.round(rect.width * dpr));
      canvas.height = Math.max(2, Math.round(rect.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      const stRect = stage.getBoundingClientRect();
      gl.uniform2f(
        uFocus,
        (stRect.left + stRect.width * 0.48 - rect.left) / Math.max(1, rect.width),
        1 - (stRect.bottom - rect.top) / Math.max(1, rect.height)
      );
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      state.tx = (e.clientX - rect.left) / Math.max(1, rect.width);
      state.ty = 1 - (e.clientY - rect.top) / Math.max(1, rect.height);
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    const io = new IntersectionObserver(([entry]) => {
      isVisible = entry.isIntersecting;
    });
    io.observe(canvas);

    const render = (t: number) => {
      if (isVisible) {
        state.intro = Math.min(1, state.intro + 0.02);
        state.mx += (state.tx - state.mx) * 0.06;
        state.my += (state.ty - state.my) * 0.06;
        gl.uniform1f(uT, t / 1000);
        gl.uniform2f(uMouse, state.mx, state.my);
        gl.uniform1f(uIn, state.intro);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      if (!reduced) {
        rafId = requestAnimationFrame(render);
      }
    };
    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  // Mouse parallax on floating coins & mascot
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e: PointerEvent) => {
      pointer.tx = e.clientX / window.innerWidth - 0.5;
      pointer.ty = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      if (window.scrollY <= window.innerHeight * 1.2) {
        pointer.x += (pointer.tx - pointer.x) * 0.06;
        pointer.y += (pointer.ty - pointer.y) * 0.06;
        const elapsed = (now - start) / 1000;
        const sy = window.scrollY;

        coinsRef.current.forEach((el, idx) => {
          if (!el) return;
          const depth = FLOATING_COINS[idx].depth;
          const bob = Math.sin(elapsed * 1.4 + idx * 0.9) * 10;
          el.style.translate = `${(-pointer.x * 42 * depth).toFixed(2)}px ${(
            -pointer.y * 30 * depth +
            bob -
            sy * 0.15 * depth
          ).toFixed(2)}px`;
        });

        if (catWrapRef.current) {
          catWrapRef.current.style.translate = `${(pointer.x * -10).toFixed(2)}px ${(
            sy * 0.05
          ).toFixed(2)}px`;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const handleCatClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerBurst(rect.left + rect.width * 0.78, rect.top + rect.height * 0.25, 18);
    setBouncing(true);
    window.setTimeout(() => setBouncing(false), 550);
  };

  return (
    <section
      id="top"
      className="relative isolate flex min-h-[100svh] items-center overflow-clip pb-[70px] pt-[110px]"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute inset-0 -z-20 h-full w-full"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[22%] bg-gradient-to-b from-transparent to-[var(--black)]"
      />

      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 items-center gap-[clamp(16px,3vw,56px)] px-[var(--gutter)] lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)]">
        {/* Left Copy */}
        <div className="flex flex-col items-start">
          <h1 className="cinu-h1 mb-6 text-[clamp(3.4rem,8.4vw,8.2rem)] leading-[0.9]">
            <span className="block">Half cat.</span>
            <span className="block">Half inu.</span>
            <span className="block gold-text">Cate Inu.</span>
          </h1>
          <p className="max-w-[30em] text-[clamp(1.05rem,1.35vw,1.25rem)] leading-[1.5] text-[var(--muted)]">
            {SITE_CONFIG.heroSubtitle}
          </p>

          <div className="mb-5 mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onOpenBuyModal}
              className="btn-cinu btn-cinu-gold"
            >
              Buy $CINU
            </button>
            <button
              type="button"
              onClick={onOpenChartModal}
              className="btn-cinu btn-cinu-ghost"
            >
              View chart
            </button>
          </div>

          <CopyAddressBar variant="dark" />

          <div className="mt-6 flex gap-6 text-[0.92rem] text-[var(--muted)]">
            <a
              href={SITE_CONFIG.xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors duration-300 hover:text-[var(--gold-hi)]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M18.24 2.25h3.31l-7.23 8.26 8.5 11.24h-6.66l-5.21-6.82-5.97 6.82H1.67l7.73-8.84L1.25 2.25h6.83l4.71 6.23zm-1.16 17.52h1.83L7.08 4.13H5.12z" />
              </svg>
              <span>{SITE_CONFIG.xHandle}</span>
            </a>
            <a
              href={SITE_CONFIG.telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 transition-colors duration-300 hover:text-[var(--gold-hi)]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                <path d="M21.94 4.3 18.7 19.6c-.24 1.08-.88 1.35-1.78.84l-4.93-3.63-2.38 2.29c-.26.26-.48.48-.99.48l.35-5.02L18.1 6.3c.4-.35-.09-.55-.62-.2L6.2 13.2l-4.86-1.52c-1.06-.33-1.08-1.06.22-1.56L20.57 2.8c.88-.33 1.65.2 1.37 1.5z" />
              </svg>
              <span>Telegram</span>
            </a>
          </div>
        </div>

        {/* Right Hero Stage */}
        <div
          ref={stageRef}
          className="relative order-first mx-auto w-[min(82%,48vh,560px)] justify-self-center lg:order-none lg:w-[min(100%,62vh,620px)]"
        >
          {/* Floating 3D CSS Coins */}
          <div className="pointer-events-none absolute -inset-x-[10%] -inset-y-[6%] z-[3]" aria-hidden="true">
            {FLOATING_COINS.map((coin, idx) => (
              <span
                key={idx}
                ref={(el) => {
                  coinsRef.current[idx] = el;
                }}
                className={`fcoin ${idx === 1 || idx === 3 ? '-z-10 opacity-75' : ''}`}
                style={
                  {
                    '--x': coin.x,
                    '--y': coin.y,
                    '--s': coin.s,
                    '--r': coin.r,
                    '--b': coin.b,
                    '--rx': coin.rx,
                    '--rz': coin.rz,
                    '--d': coin.d,
                  } as React.CSSProperties
                }
              >
                <span className="coin3">
                  {RIM_SLICES.map((k, sIdx) => (
                    <i
                      key={sIdx}
                      className="rim"
                      style={{ '--k': k } as React.CSSProperties}
                    />
                  ))}
                  <i
                    className="face"
                    style={{ backgroundImage: `url(${ASSETS.coinEmblem})` }}
                  />
                  <i
                    className="face back"
                    style={{ backgroundImage: `url(${ASSETS.coinEmblem})` }}
                  />
                </span>
              </span>
            ))}
          </div>

          {/* Warm Spotlight Floor */}
          <div
            aria-hidden="true"
            className="absolute -bottom-[3%] left-1/2 z-[1] aspect-[3.4] w-[120%] -translate-x-[52%] blur-[6px]"
            style={{
              background:
                'radial-gradient(closest-side, #ffd66e80, #f6b61733 38%, #f6b6170d 68%, transparent 100%)',
            }}
          />

          {/* Interactive Hero Mascot */}
          <button
            type="button"
            onClick={handleCatClick}
            aria-label="CINU with a gold coin — click for coin burst"
            className="group relative z-[2] block w-full cursor-pointer"
          >
            <div
              ref={catWrapRef}
              className={`relative aspect-square w-full overflow-hidden rounded-[36px] transition-transform duration-300 ${
                bouncing ? '-translate-y-7 scale-y-[1.04] scale-x-[0.97]' : 'group-hover:scale-[1.015]'
              }`}
              style={{
                filter: 'drop-shadow(0 0 60px rgba(246, 182, 23, 0.2))',
              }}
            >
              <img
                src={ASSETS.heroMascot}
                alt="CINU, a small orange tabby Shiba-cat holding up a gold CATE coin"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[36px]"
                style={{
                  background:
                    'radial-gradient(circle at 50% 45%, transparent 48%, rgba(10, 8, 6, 0.85) 88%, #0a0806 100%)',
                }}
              />
            </div>
          </button>
        </div>
      </div>

      {/* Scroll Hint */}
      <a
        href="#meet"
        aria-label="Scroll to Meet Cate Inu"
        className="absolute bottom-[26px] left-1/2 hidden h-[42px] w-[26px] -translate-x-1/2 rounded-[14px] border-[1.5px] border-[#f5ead64d] lg:block"
      >
        <span className="scroll-hint-dot absolute left-1/2 top-2 h-2 w-[3px] -translate-x-1/2 rounded-[2px] bg-[var(--gold)]" />
      </a>
    </section>
  );
}
