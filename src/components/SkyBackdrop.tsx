import { memo, useEffect, useRef, useState } from 'react';

const PLANET_VIDEO_URL =
  'https://d2ol7oe51mr4n9.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/e859f229-8ebd-43fb-a5a0-58006ba75327.mp4';

// Deterministic PRNG so star positions stay rock-solid across resizes
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Polar colour lookup table (radial distance normalized around the rim)
const RIM_COLOR_TABLE: Array<[number, number, number, number, number]> = [
  [-0.08, 0, 0, 0, 0],
  [-0.02, 42, 6, 88, 0.25],
  [-0.004, 175, 76, 255, 0.72],
  [0.0, 244, 212, 255, 0.96],
  [0.012, 185, 58, 255, 0.88],
  [0.036, 147, 18, 255, 0.68],
  [0.085, 118, 12, 212, 0.36],
  [0.16, 76, 8, 148, 0.16],
  [0.26, 36, 4, 72, 0.05],
  [0.36, 0, 0, 0, 0],
];

function samplePolarTable(offset: number): [number, number, number, number] {
  if (offset <= RIM_COLOR_TABLE[0][0]) return [0, 0, 0, 0];
  const last = RIM_COLOR_TABLE[RIM_COLOR_TABLE.length - 1];
  if (offset >= last[0]) return [0, 0, 0, 0];

  for (let i = 0; i < RIM_COLOR_TABLE.length - 1; i++) {
    const a = RIM_COLOR_TABLE[i];
    const b = RIM_COLOR_TABLE[i + 1];
    if (offset >= a[0] && offset <= b[0]) {
      const t = (offset - a[0]) / (b[0] - a[0]);
      const s = t * t * (3 - 2 * t);
      return [
        a[1] + (b[1] - a[1]) * s,
        a[2] + (b[2] - a[2]) * s,
        a[3] + (b[3] - a[3]) * s,
        a[4] + (b[4] - a[4]) * s,
      ];
    }
  }
  return [0, 0, 0, 0];
}

function paintStaticStars(canvas: HTMLCanvasElement) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = window.innerWidth;
  const h = window.innerHeight;
  canvas.width = Math.max(1, Math.floor(w * dpr));
  canvas.height = Math.max(1, Math.floor(h * dpr));
  const ctx = canvas.getContext('2d', { alpha: false });
  if (!ctx) return;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, w, h);

  const rand = mulberry32(48271);
  const count = Math.min(320, Math.floor((w * h) / 4500));

  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const sizePick = rand();
    const radius = sizePick > 0.94 ? 1.55 : sizePick > 0.72 ? 1.05 : 0.65;
    const alpha = 0.16 + rand() * 0.66;
    const tint = rand();
    let color = `rgba(255,255,255,${alpha.toFixed(3)})`;
    if (tint > 0.85) {
      color = `rgba(222,198,255,${(alpha * 0.92).toFixed(3)})`;
    } else if (tint < 0.12) {
      color = `rgba(198,214,255,${(alpha * 0.82).toFixed(3)})`;
    }

    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();

    if (sizePick > 0.96) {
      const g = ctx.createRadialGradient(x, y, 0, x, y, 5.5);
      g.addColorStop(0, `rgba(235,212,255,${(alpha * 0.45).toFixed(3)})`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, 5.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// Optimized 1/4-resolution polar lookup canvas (16x fewer pixels -> <4ms paint, silkier glow)
function paintPolarPlanetRim(canvas: HTMLCanvasElement, isMobile: boolean) {
  const cw = isMobile ? 220 : 418;
  const ch = isMobile ? 110 : 179;
  canvas.width = cw;
  canvas.height = ch;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const img = ctx.createImageData(cw, ch);
  const data = img.data;

  const cx = cw * 0.5;
  const cy = isMobile ? -ch * 1.68 : -ch * 1.82;
  const rimRadius = isMobile ? ch * 2.02 : ch * 2.15;
  const normBase = isMobile ? ch * 1.05 : ch * 1.25;
  const angDenom = isMobile ? 0.36 : 0.24;

  for (let y = 0; y < ch; y++) {
    const dy = y - cy;
    const dy2 = dy * dy;
    const rowOffset = y * cw * 4;
    for (let x = 0; x < cw; x++) {
      const dx = x - cx;
      const dist = Math.sqrt(dx * dx + dy2);
      const angle = Math.atan2(dx, dy);

      const angFalloff = Math.exp(-(angle * angle) / angDenom);
      if (angFalloff < 0.01) continue;

      const ripple =
        Math.sin(angle * 23.0) * 0.0022 +
        Math.cos(angle * 41.0 + 1.1) * 0.0014 +
        Math.sin(angle * 9.0 - 0.6) * 0.003;

      const radialOffset = (dist - rimRadius) / normBase + ripple;
      const [r, g, b, a] = samplePolarTable(radialOffset);
      if (a <= 0.002) continue;

      const magBoost = Math.pow(Math.min(1, Math.abs(angle) * 2.2), 1.4);
      const finalR = Math.min(255, r + magBoost * 44 * a);
      const finalG = Math.max(0, g * (1 - magBoost * 0.16));
      const finalB = Math.min(255, b + (1 - magBoost) * 18 * a);
      const finalA = Math.min(1, a * (0.28 + 0.72 * angFalloff));

      const idx = rowOffset + x * 4;
      data[idx] = finalR;
      data[idx + 1] = finalG;
      data[idx + 2] = finalB;
      data[idx + 3] = Math.round(finalA * 255);
    }
  }

  ctx.putImageData(img, 0, 0);

  const bloom = ctx.createRadialGradient(
    cx,
    rimRadius + cy + 3,
    2,
    cx,
    rimRadius + cy + 9,
    isMobile ? cw * 0.45 : 160
  );
  bloom.addColorStop(0, 'rgba(206, 130, 255, 0.38)');
  bloom.addColorStop(0.32, 'rgba(147, 18, 255, 0.24)');
  bloom.addColorStop(0.7, 'rgba(92, 12, 180, 0.08)');
  bloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = bloom;
  ctx.fillRect(0, 0, cw, ch);
  ctx.globalCompositeOperation = 'source-over';
}

interface SkyBackdropProps {
  isMobile: boolean;
  reducedMotion: boolean;
  stageScale: number;
  stageLeft: number;
  stageTop: number;
}

export const SkyBackdrop = memo(function SkyBackdrop({
  isMobile,
  reducedMotion,
  stageScale,
  stageLeft,
  stageTop,
}: SkyBackdropProps) {
  const starCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const rimCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoARef = useRef<HTMLVideoElement | null>(null);
  const videoBRef = useRef<HTMLVideoElement | null>(null);
  const lastSizeRef = useRef({ w: 0, h: 0 });
  const lastRimModeRef = useRef<boolean | null>(null);
  const [videoReady, setVideoReady] = useState(false);

  const allowVideo = !isMobile && !reducedMotion;

  // Draw static stars once on mount and on actual dimension change (rAF debounced)
  useEffect(() => {
    let rafId = 0;
    const draw = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (starCanvasRef.current && (lastSizeRef.current.w !== w || lastSizeRef.current.h !== h)) {
        lastSizeRef.current = { w, h };
        paintStaticStars(starCanvasRef.current);
      }
      if (rimCanvasRef.current && lastRimModeRef.current !== isMobile) {
        lastRimModeRef.current = isMobile;
        paintPolarPlanetRim(rimCanvasRef.current, isMobile);
      }
    };

    const onResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(draw);
    };

    draw();
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [isMobile]);

  // Seamless crossfade loop between two stacked videos (halves initial video download bandwidth)
  useEffect(() => {
    if (!allowVideo) {
      setVideoReady(false);
      return;
    }

    const vA = videoARef.current;
    const vB = videoBRef.current;
    if (!vA || !vB) return;

    let rafId = 0;
    let disposed = false;
    let activeIdx: 0 | 1 = 0;
    let crossfading = false;
    let standbyLoaded = false;
    const FADE_SEC = 1.0;

    const getPair = () => (activeIdx === 0 ? [vA, vB] : [vB, vA]);

    vA.style.opacity = '1';
    vB.style.opacity = '0';

    const startPlayback = () => {
      if (disposed) return;
      vA.play()
        .then(() => {
          if (!disposed) setVideoReady(true);
        })
        .catch(() => {});
    };

    if (vA.readyState >= 2) {
      startPlayback();
    } else {
      vA.addEventListener('canplay', startPlayback, { once: true });
    }

    const tick = () => {
      if (disposed) return;
      const [active, standby] = getPair();
      const dur = active.duration;

      if (dur && Number.isFinite(dur) && dur > FADE_SEC * 1.2) {
        const remaining = dur - active.currentTime;

        // Warm up standby video just before the crossfade begins
        if (!standbyLoaded && remaining <= FADE_SEC + 0.8) {
          standbyLoaded = true;
          standby.preload = 'auto';
          standby.load();
        }

        if (remaining <= FADE_SEC && remaining > 0) {
          if (!crossfading) {
            crossfading = true;
            standby.currentTime = 0;
            standby.play().catch(() => {});
          }
          const progress = Math.min(1, Math.max(0, (FADE_SEC - remaining) / FADE_SEC));
          const ease = 0.5 - 0.5 * Math.cos(progress * Math.PI);
          active.style.opacity = (1 - ease).toFixed(3);
          standby.style.opacity = ease.toFixed(3);
        } else if (
          crossfading &&
          active.currentTime < FADE_SEC &&
          standby.currentTime >= FADE_SEC * 0.5
        ) {
          active.style.opacity = '0';
          standby.style.opacity = '1';
          active.pause();
          activeIdx = activeIdx === 0 ? 1 : 0;
          crossfading = false;
        } else if (crossfading && remaining <= 0.04) {
          active.style.opacity = '0';
          standby.style.opacity = '1';
          active.pause();
          active.currentTime = 0;
          activeIdx = activeIdx === 0 ? 1 : 0;
          crossfading = false;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    const handleEnded = (idx: 0 | 1) => () => {
      if (disposed || activeIdx !== idx) return;
      const [active, standby] = getPair();
      standby.style.opacity = '1';
      active.style.opacity = '0';
      active.currentTime = 0;
      standby.play().catch(() => {});
      activeIdx = idx === 0 ? 1 : 0;
      crossfading = false;
    };

    const onEndA = handleEnded(0);
    const onEndB = handleEnded(1);
    vA.addEventListener('ended', onEndA);
    vB.addEventListener('ended', onEndB);

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      vA.removeEventListener('canplay', startPlayback);
      vA.removeEventListener('ended', onEndA);
      vB.removeEventListener('ended', onEndB);
      vA.pause();
      vB.pause();
    };
  }, [allowVideo]);

  const videoContainerWidth = 1672 * stageScale;
  const videoContainerHeight = 717 * stageScale;

  return (
    <div
      className="fixed inset-0 pointer-events-none overflow-hidden bg-black"
      aria-hidden="true"
    >
      {/* Static procedural starfield canvas */}
      <canvas ref={starCanvasRef} className="absolute inset-0 w-full h-full block" />

      {/* Optimized polar planet-rim canvas fallback */}
      <div
        className="absolute mix-blend-screen transition-opacity duration-700"
        style={
          isMobile
            ? {
                top: 0,
                left: '50%',
                transform: 'translateX(-50%)',
                width: '130vw',
                maxWidth: '900px',
                height: '380px',
                opacity: 1,
              }
            : {
                top: `${stageTop}px`,
                left: `${stageLeft}px`,
                width: `${videoContainerWidth}px`,
                height: `${videoContainerHeight}px`,
                opacity: allowVideo && videoReady ? 0.16 : 1,
              }
        }
      >
        <canvas ref={rimCanvasRef} className="w-full h-full block object-cover" />
      </div>

      {/* Desktop crossfading glow video (mix-blend-mode: screen keeps black transparent) */}
      {allowVideo && (
        <div
          className="absolute mix-blend-screen"
          style={{
            top: `${stageTop}px`,
            left: `${stageLeft}px`,
            width: `${videoContainerWidth}px`,
            height: `${videoContainerHeight}px`,
            opacity: videoReady ? 1 : 0,
            transition: 'opacity 800ms ease',
            maskImage:
              'linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%), linear-gradient(180deg, black 0%, black 78%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%), linear-gradient(180deg, black 0%, black 78%, transparent 100%)',
            maskComposite: 'intersect',
            WebkitMaskComposite: 'source-in',
          }}
        >
          <video
            ref={videoARef}
            src={PLANET_VIDEO_URL}
            muted
            playsInline
            preload="auto"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 1 }}
          />
          <video
            ref={videoBRef}
            src={PLANET_VIDEO_URL}
            muted
            playsInline
            preload="none"
            className="absolute inset-0 w-full h-full object-cover"
            style={{ opacity: 0 }}
          />
        </div>
      )}
    </div>
  );
});
