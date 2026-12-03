import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ASSETS } from '../config/assets';

export function Coin3DCanvas() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    } catch {
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmrem.fromScene(roomEnv, 0.03).texture;
    scene.environment = envTex;

    const dirLight = new THREE.DirectionalLight(0xfff0d0, 1.4);
    dirLight.position.set(2.5, 3, 4);
    scene.add(dirLight);

    const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 50);
    camera.position.set(0, 0, 6.2);

    const coinGroup = new THREE.Group();
    const thickness = 0.17;

    // Reeded rim bump map
    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = 64;
    bumpCanvas.height = 8;
    const bctx = bumpCanvas.getContext('2d')!;
    const grad = bctx.createLinearGradient(0, 0, 64, 0);
    grad.addColorStop(0, '#000');
    grad.addColorStop(0.5, '#fff');
    grad.addColorStop(1, '#000');
    bctx.fillStyle = grad;
    bctx.fillRect(0, 0, 64, 8);
    const bumpTex = new THREE.CanvasTexture(bumpCanvas);
    bumpTex.wrapS = THREE.RepeatWrapping;
    bumpTex.wrapT = THREE.RepeatWrapping;
    bumpTex.repeat.set(110, 1);

    const rimGeo = new THREE.CylinderGeometry(1, 1, thickness, 160, 1, true);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0xf2aa14,
      metalness: 1,
      roughness: 0.28,
      bumpMap: bumpTex,
      bumpScale: 1.4,
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.rotation.x = Math.PI / 2;
    coinGroup.add(rimMesh);

    const texLoader = new THREE.TextureLoader();
    const faceTex = texLoader.load(ASSETS.coinEmblem, () => {
      setIsLive(true);
      renderFrame(0);
    });
    faceTex.colorSpace = THREE.SRGBColorSpace;
    faceTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

    const faceMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      metalness: 0.7,
      roughness: 0.34,
      envMapIntensity: 0.85,
    });

    const frontFace = new THREE.Mesh(new THREE.CircleGeometry(1, 128), faceMat);
    frontFace.position.z = thickness / 2;
    const backFace = new THREE.Mesh(new THREE.CircleGeometry(1, 128), faceMat);
    backFace.position.z = -thickness / 2;
    backFace.rotation.y = Math.PI;
    coinGroup.add(frontFace, backFace);
    scene.add(coinGroup);

    const state = { scroll: 0, px: 0, py: 0, tx: 0, ty: 0 };
    let visible = false;
    let rafId = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      renderer.setSize(rect.width, rect.height, false);
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
    };
    resize();

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const onScroll = () => {
      const rect = wrap.getBoundingClientRect();
      const total = window.innerHeight + rect.height;
      state.scroll = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const onMove = (e: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      state.tx = (e.clientX - rect.left) / rect.width - 0.5;
      state.ty = (e.clientY - rect.top) / rect.height - 0.5;
    };
    const onLeave = () => {
      state.tx = 0;
      state.ty = 0;
    };
    wrap.addEventListener('pointermove', onMove);
    wrap.addEventListener('pointerleave', onLeave);

    function renderFrame(time = 0) {
      state.px += (state.tx - state.px) * 0.06;
      state.py += (state.ty - state.py) * 0.06;
      const t = reduced ? 0 : time / 1000;
      coinGroup.rotation.y = -0.45 + state.scroll * Math.PI * 4 + Math.sin(t * 0.6) * 0.14 + state.px * 0.55;
      coinGroup.rotation.x = 0.1 + Math.sin(t * 0.9) * 0.05 + state.py * 0.35;
      coinGroup.position.y = Math.sin(t * 1.1) * 0.06;
      renderer.render(scene, camera);
    }

    const loop = (t: number) => {
      if (visible) {
        renderFrame(t);
        rafId = requestAnimationFrame(loop);
      }
    };

    const io = new IntersectionObserver(([entry]) => {
      const prev = visible;
      visible = entry.isIntersecting;
      if (visible && !prev) {
        rafId = requestAnimationFrame(loop);
      }
    });
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener('scroll', onScroll);
      wrap.removeEventListener('pointermove', onMove);
      wrap.removeEventListener('pointerleave', onLeave);
      roomEnv.dispose();
      pmrem.dispose();
      rimGeo.dispose();
      rimMat.dispose();
      faceMat.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative aspect-square w-[min(100%,540px)] justify-self-center">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute -inset-[12%] h-[124%] w-[124%] transition-opacity duration-500 ${
          isLive ? 'opacity-100' : 'opacity-0'
        }`}
      />
      <img
        src={ASSETS.coinEmblem}
        alt="The gold Cate Inu coin with a C that has two small cat ears"
        referrerPolicy="no-referrer"
        className={`absolute inset-[9%] h-[82%] w-[82%] rounded-full object-cover shadow-[0_30px_40px_#5a280059] transition-opacity duration-400 ${
          isLive ? 'opacity-0 pointer-events-none' : 'opacity-100'
        }`}
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-[4%] left-1/2 h-[9%] w-[70%] -translate-x-1/2 rounded-full blur-[6px]"
        style={{ background: 'radial-gradient(closest-side, #461c0080, transparent)' }}
      />
    </div>
  );
}
