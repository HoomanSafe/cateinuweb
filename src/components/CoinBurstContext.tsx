import React, { createContext, useCallback, useContext, useEffect, useRef } from 'react';
import { ASSETS } from '../config/assets';

interface BurstCoin {
  el: HTMLImageElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  vr: number;
  life: number;
}

interface CoinBurstContextValue {
  triggerBurst: (clientX: number, clientY: number, count?: number) => void;
}

const CoinBurstContext = createContext<CoinBurstContextValue>({
  triggerBurst: () => {},
});

export function useCoinBurst() {
  return useContext(CoinBurstContext);
}

export function CoinBurstProvider({ children }: { children: React.ReactNode }) {
  const layerRef = useRef<HTMLDivElement>(null);
  const reducedMotionRef = useRef(false);

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }, []);

  const triggerBurst = useCallback((clientX: number, clientY: number, count = 14) => {
    if (reducedMotionRef.current || !layerRef.current) return;
    const container = layerRef.current;

    const coins: BurstCoin[] = Array.from({ length: count }, () => {
      const el = document.createElement('img');
      el.src = ASSETS.coinEmblem;
      el.alt = '';
      el.referrerPolicy = 'no-referrer';
      const size = 20 + Math.random() * 20;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
      el.style.borderRadius = '50%';
      el.style.objectFit = 'cover';
      el.style.position = 'absolute';
      el.style.top = '0';
      el.style.left = '0';
      el.style.willChange = 'transform, opacity';
      el.style.boxShadow = '0 4px 12px rgba(246,182,23,0.45)';
      container.appendChild(el);

      const angle = -Math.PI * 0.95 + Math.random() * Math.PI * 0.9;
      const speed = 380 + Math.random() * 520;
      return {
        el,
        x: clientX - size / 2,
        y: clientY - size / 2,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: (Math.random() - 0.5) * 360,
        vr: (Math.random() - 0.5) * 1080,
        life: 0,
      };
    });

    let prev = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - prev) / 1000, 0.04);
      prev = now;
      let alive = false;
      for (const c of coins) {
        c.life += dt;
        c.vy += 2200 * dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.r += c.vr * dt;
        const opacity = Math.max(0, 1 - Math.max(0, c.life - 0.8) / 0.5);
        c.el.style.transform = `translate(${c.x}px, ${c.y}px) rotate(${c.r}deg) rotateY(${c.r * 1.7}deg)`;
        c.el.style.opacity = String(opacity);
        if (opacity > 0 && c.y < window.innerHeight + 60) {
          alive = true;
        }
      }
      if (alive) {
        requestAnimationFrame(step);
      } else {
        coins.forEach((c) => c.el.remove());
      }
    };
    requestAnimationFrame(step);
  }, []);

  return (
    <CoinBurstContext.Provider value={{ triggerBurst }}>
      <div
        ref={layerRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[60] overflow-hidden"
      />
      {children}
    </CoinBurstContext.Provider>
  );
}
