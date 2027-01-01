import React, { useEffect, useRef } from 'react';

interface Star {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
}

interface SeaMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

/**
 * Brand-new serene moonlit Grand Line ocean backdrop for the main app shell:
 * - Deep starry midnight-to-sapphire sky blending into a calm horizon glow
 * - Soft luminous moon with live shimmering water reflection ribbons
 * - 5 smooth layered translucent ocean swells with subtle moonlit crests
 * - Gentle drifting sea-mist motes & subtle cursor parallax depth
 * - Respects prefers-reduced-motion cleanly
 */
export const OceanBackdrop: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Stars confined cleanly to the upper sky
    const stars: Star[] = Array.from({ length: 54 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.42,
      r: 0.6 + Math.random() * 1.35,
      phase: Math.random() * Math.PI * 2,
      speed: 0.0008 + Math.random() * 0.0014,
    }));

    // Subtle floating sea-breeze light motes
    const motes: SeaMote[] = Array.from({ length: 26 }, () => ({
      x: Math.random(),
      y: 0.42 + Math.random() * 0.58,
      vx: 0.000012 + Math.random() * 0.000024,
      vy: -(0.000006 + Math.random() * 0.000016),
      r: 0.9 + Math.random() * 1.8,
      alpha: 0.16 + Math.random() * 0.34,
      phase: Math.random() * Math.PI * 2,
    }));

    // Smooth cursor parallax (subtle luxury feel)
    const target = { x: 0, y: 0 };
    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / Math.max(1, width) - 0.5) * 2;
      target.y = (e.clientY / Math.max(1, height) - 0.5) * 2;
    };

    window.addEventListener('resize', resize);
    if (!reduceMotion) {
      window.addEventListener('pointermove', onMove, { passive: true });
    }

    const draw = (time: number) => {
      pointer.x += (target.x - pointer.x) * 0.04;
      pointer.y += (target.y - pointer.y) * 0.04;

      const horizonY = height * 0.46 + pointer.y * 8;
      const moonX = width * 0.78 - pointer.x * 16;
      const moonY = height * 0.21 - pointer.y * 10;

      // 1. Clean twilight sky -> deep sapphire ocean base
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, '#040A16');
      skyGrad.addColorStop(0.28, '#081B33');
      skyGrad.addColorStop(0.45, '#0F375B');
      skyGrad.addColorStop(0.47, '#0C3152');
      skyGrad.addColorStop(0.68, '#071E35');
      skyGrad.addColorStop(1, '#040B16');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // 2. Soft horizon atmospheric glow beneath the moon
      const horizonGlow = ctx.createRadialGradient(
        moonX,
        horizonY,
        12,
        moonX,
        horizonY,
        Math.max(width, height) * 0.58
      );
      horizonGlow.addColorStop(0, 'rgba(130, 206, 250, 0.22)');
      horizonGlow.addColorStop(0.35, 'rgba(56, 138, 196, 0.12)');
      horizonGlow.addColorStop(0.7, 'rgba(18, 60, 102, 0.04)');
      horizonGlow.addColorStop(1, 'rgba(4, 10, 22, 0)');
      ctx.fillStyle = horizonGlow;
      ctx.fillRect(0, 0, width, height);

      // Subtle cool teal depth pool on bottom-left for balanced lighting
      const seaLeftGlow = ctx.createRadialGradient(
        width * 0.22,
        height * 0.84,
        20,
        width * 0.22,
        height * 0.84,
        Math.max(width, height) * 0.5
      );
      seaLeftGlow.addColorStop(0, 'rgba(26, 108, 146, 0.16)');
      seaLeftGlow.addColorStop(1, 'rgba(4, 11, 22, 0)');
      ctx.fillStyle = seaLeftGlow;
      ctx.fillRect(0, 0, width, height);

      // 3. Delicate twinkling stars
      for (const s of stars) {
        const twinkle = reduceMotion
          ? 0.65
          : 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        const sx = s.x * width - pointer.x * 6;
        const sy = s.y * height - pointer.y * 4;
        ctx.fillStyle = `rgba(220, 238, 255, ${twinkle * 0.58})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // 4. Clean luminous silver moon + soft halo
      const moonHalo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 190);
      moonHalo.addColorStop(0, 'rgba(235, 244, 255, 0.28)');
      moonHalo.addColorStop(0.28, 'rgba(138, 200, 245, 0.14)');
      moonHalo.addColorStop(1, 'rgba(15, 55, 91, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 190, 0, Math.PI * 2);
      ctx.fill();

      const moonDisc = ctx.createRadialGradient(moonX - 7, moonY - 7, 4, moonX, moonY, 34);
      moonDisc.addColorStop(0, 'rgba(252, 250, 242, 0.96)');
      moonDisc.addColorStop(0.82, 'rgba(220, 235, 252, 0.88)');
      moonDisc.addColorStop(1, 'rgba(165, 205, 240, 0.25)');
      ctx.fillStyle = moonDisc;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 34, 0, Math.PI * 2);
      ctx.fill();

      // 5. Crisp horizon sheen line
      const sheenGrad = ctx.createLinearGradient(0, horizonY, width, horizonY);
      sheenGrad.addColorStop(0, 'rgba(130, 206, 255, 0)');
      sheenGrad.addColorStop(0.55, 'rgba(148, 218, 255, 0.22)');
      sheenGrad.addColorStop(0.78, 'rgba(235, 246, 255, 0.36)');
      sheenGrad.addColorStop(1, 'rgba(130, 206, 255, 0)');
      ctx.strokeStyle = sheenGrad;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(width, horizonY);
      ctx.stroke();

      // 6. Shimmering moonlight reflection ribbons across the sea
      const ribbonCount = 24;
      for (let i = 0; i < ribbonCount; i += 1) {
        const t = i / (ribbonCount - 1);
        const ry = horizonY + 8 + t * t * (height - horizonY - 12);
        const spread = 24 + t * 140;
        const drift = reduceMotion
          ? 0
          : Math.sin(time * 0.0014 + i * 0.85) * (8 + t * 24) +
            Math.cos(time * 0.0009 - i * 1.1) * (4 + t * 10);
        const rw = spread * (reduceMotion ? 0.8 : 0.72 + 0.28 * Math.sin(time * 0.0018 + i));
        const alpha = (1 - t * 0.72) * 0.22;

        ctx.fillStyle = `rgba(218, 240, 255, ${alpha})`;
        ctx.beginPath();
        ctx.roundRect(moonX + drift - rw * 0.5, ry, rw, 1.6 + t * 2.2, 2);
        ctx.fill();
      }

      // 7. Five smooth layered translucent ocean swells with crisp foam crests
      const waveLayers = [
        { y: 0.49, amp: 5, freq: 0.0032, speed: 0.00045, fill: 'rgba(13, 56, 92, 0.45)', crest: 'rgba(162, 222, 255, 0.16)', par: 8 },
        { y: 0.56, amp: 8, freq: 0.0028, speed: 0.00062, fill: 'rgba(10, 44, 74, 0.52)', crest: 'rgba(148, 214, 255, 0.14)', par: 12 },
        { y: 0.65, amp: 11, freq: 0.0024, speed: 0.00078, fill: 'rgba(8, 34, 59, 0.58)', crest: 'rgba(132, 200, 248, 0.12)', par: 17 },
        { y: 0.76, amp: 14, freq: 0.0021, speed: 0.00096, fill: 'rgba(6, 25, 45, 0.66)', crest: 'rgba(116, 186, 240, 0.11)', par: 22 },
        { y: 0.87, amp: 16, freq: 0.0019, speed: 0.00112, fill: 'rgba(4, 16, 30, 0.78)', crest: 'rgba(98, 170, 228, 0.09)', par: 28 },
      ];

      waveLayers.forEach((layer, idx) => {
        const baseY = height * layer.y + pointer.y * (layer.par * 0.45);
        const phase = reduceMotion ? idx * 1.4 : time * layer.speed + idx * 1.6;
        const step = 28;

        ctx.beginPath();
        ctx.moveTo(0, height);
        for (let x = 0; x <= width + step; x += step) {
          const y =
            baseY +
            Math.sin((x + pointer.x * layer.par) * layer.freq + phase) * layer.amp +
            Math.cos(x * layer.freq * 1.85 - phase * 0.7) * (layer.amp * 0.38);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(width, height);
        ctx.closePath();
        ctx.fillStyle = layer.fill;
        ctx.fill();

        // Subtle luminous moonlit wave crest stroke
        ctx.beginPath();
        for (let x = 0; x <= width + step; x += step) {
          const y =
            baseY +
            Math.sin((x + pointer.x * layer.par) * layer.freq + phase) * layer.amp +
            Math.cos(x * layer.freq * 1.85 - phase * 0.7) * (layer.amp * 0.38);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = layer.crest;
        ctx.lineWidth = 1.25;
        ctx.stroke();
      });

      // 8. Soft floating ocean light motes (minimal & serene)
      for (const m of motes) {
        if (!reduceMotion) {
          m.x = (m.x + m.vx + 1) % 1;
          m.y += m.vy;
          if (m.y < 0.42) {
            m.y = 1.02;
            m.x = Math.random();
          }
        }
        const twinkle = reduceMotion ? 0.6 : 0.45 + 0.55 * Math.sin(time * 0.0018 + m.phase);
        ctx.fillStyle = `rgba(176, 226, 255, ${m.alpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (reduceMotion) {
      draw(0);
      return () => window.removeEventListener('resize', resize);
    }

    let rafId = 0;
    const loop = (t: number) => {
      draw(t);
      rafId = window.requestAnimationFrame(loop);
    };
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
};
