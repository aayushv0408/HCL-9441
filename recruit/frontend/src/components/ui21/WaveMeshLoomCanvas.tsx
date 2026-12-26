import { useEffect, useRef } from 'react';

/**
 * Combines a cursor-reactive Wave Mesh field with Temporal Loom glowing threads.
 * Respects `prefers-reduced-motion` and pauses when tab is hidden.
 */
export function WaveMeshLoomCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const pointer = { x: width * 0.5, y: height * 0.4, active: false };
    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);

    let raf = 0;
    let t = 0;

    const draw = () => {
      if (document.visibilityState === 'hidden') {
        raf = requestAnimationFrame(draw);
        return;
      }

      t += reduced ? 0 : 0.014;
      ctx.clearRect(0, 0, width, height);

      // Base deep obsidian backdrop glow
      const bgGrad = ctx.createRadialGradient(
        width * 0.5,
        height * 0.25,
        40,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.85
      );
      bgGrad.addColorStop(0, 'rgba(30, 41, 92, 0.28)');
      bgGrad.addColorStop(0.5, 'rgba(13, 18, 36, 0.16)');
      bgGrad.addColorStop(1, 'rgba(6, 7, 11, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // 1. Temporal Loom vertical warp threads
      const warpCount = 14;
      for (let i = 0; i <= warpCount; i++) {
        const baseX = (width / warpCount) * i;
        ctx.beginPath();
        for (let y = 0; y <= height; y += 32) {
          const dx = pointer.active ? baseX - pointer.x : 0;
          const dy = pointer.active ? y - pointer.y : 0;
          const dist = Math.sqrt(dx * dx + dy * dy);
          const pull = pointer.active && dist < 240 ? ((240 - dist) / 240) * 18 * Math.sign(dx || 1) : 0;
          const wave = Math.sin(y * 0.008 + t + i * 0.4) * 6;
          const x = baseX + wave + pull;
          if (y === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = i % 3 === 0 ? 'rgba(56, 189, 248, 0.07)' : 'rgba(129, 140, 248, 0.045)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // 2. Wave Mesh harmonic ribbons
      const ribbonCount = 16;
      for (let r = 0; r < ribbonCount; r++) {
        const ratio = r / (ribbonCount - 1);
        const baseY = height * 0.16 + ratio * height * 0.72;
        ctx.beginPath();

        for (let x = 0; x <= width; x += 22) {
          const nx = x / width;
          const primary = Math.sin(nx * 5.2 + t * 1.15 + r * 0.28) * 26;
          const secondary = Math.cos(nx * 9.5 - t * 0.8 + r * 0.45) * 11;

          let cursorRipple = 0;
          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = baseY - pointer.y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < 220) {
              cursorRipple = Math.sin(d * 0.045 - t * 4) * ((220 - d) / 220) * 22;
            }
          }

          const y = baseY + primary + secondary + cursorRipple;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        const lineGrad = ctx.createLinearGradient(0, baseY, width, baseY);
        lineGrad.addColorStop(0, 'rgba(56, 189, 248, 0.02)');
        lineGrad.addColorStop(0.35, `rgba(56, 189, 248, ${0.08 + ratio * 0.1})`);
        lineGrad.addColorStop(0.65, `rgba(139, 92, 246, ${0.09 + ratio * 0.08})`);
        lineGrad.addColorStop(1, 'rgba(16, 185, 129, 0.03)');

        ctx.strokeStyle = lineGrad;
        ctx.lineWidth = r % 4 === 0 ? 1.5 : 0.9;
        ctx.stroke();

        // Temporal Loom luminous shuttle pulse along select ribbons
        if (!reduced && r % 3 === 0) {
          const pulseX = ((t * 90 + r * 140) % (width + 200)) - 100;
          const nx = pulseX / width;
          const pulseY =
            baseY +
            Math.sin(nx * 5.2 + t * 1.15 + r * 0.28) * 26 +
            Math.cos(nx * 9.5 - t * 0.8 + r * 0.45) * 11;
          ctx.beginPath();
          ctx.arc(pulseX, pulseY, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = r % 2 === 0 ? 'rgba(56, 189, 248, 0.75)' : 'rgba(167, 139, 250, 0.75)';
          ctx.fill();
        }
      }

      if (!reduced) {
        raf = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
