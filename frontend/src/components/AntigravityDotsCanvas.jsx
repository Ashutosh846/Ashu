import { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Interactive Antigravity-inspired dot-field background.
 * Dots subtly displace, scale, and shift color in a spring-physics wave around the cursor.
 * Pauses automatically when offscreen and respects prefers-reduced-motion.
 */
export const AntigravityDotsCanvas = ({
  spacing = 30,
  baseRadius = 1.6,
  maxRadius = 4.5,
  influenceRadius = 175,
  baseRgb = [20, 33, 61],
  baseAlpha = 0.2,
  accentRgb = [255, 90, 31],
  activeRgb = [20, 33, 61],
  className = '',
}) => {
  const canvasRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let dots = [];
    let rafId = null;
    let isVisible = true;
    const pointer = { x: -9999, y: -9999, active: false };
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;

    const buildGrid = () => {
      const rect = parent.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      dots = [];
      const cols = Math.ceil(width / spacing) + 1;
      const rows = Math.ceil(height / spacing) + 1;
      const offsetX = (width - (cols - 1) * spacing) / 2;
      const offsetY = (height - (rows - 1) * spacing) / 2;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const hx = offsetX + c * spacing;
          const hy = offsetY + r * spacing;
          dots.push({
            hx,
            hy,
            x: hx,
            y: hy,
            vx: 0,
            vy: 0,
            radius: baseRadius,
            mix: 0,
            phase: (r * 0.45 + c * 0.35) % (Math.PI * 2),
          });
        }
      }
    };

    const drawStatic = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = `rgba(${baseRgb[0]}, ${baseRgb[1]}, ${baseRgb[2]}, ${baseAlpha})`;
      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        ctx.beginPath();
        ctx.arc(d.hx, d.hy, baseRadius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (time) => {
      if (!isVisible) {
        rafId = null;
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const t = time * 0.0015;
      const rSq = influenceRadius * influenceRadius;

      for (let i = 0; i < dots.length; i += 1) {
        const d = dots[i];
        let targetMix = 0;
        let targetR = baseRadius;

        if (pointer.active && !isCoarsePointer) {
          const dx = d.hx - pointer.x;
          const dy = d.hy - pointer.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < rSq) {
            const dist = Math.sqrt(distSq) || 0.001;
            const norm = 1 - dist / influenceRadius;
            // Smooth bell/halo curve so dots ripple outward around cursor
            const force = Math.pow(norm, 1.45) * 26;
            const ux = dx / dist;
            const uy = dy / dist;

            // Radial push + subtle antigravity orbital swirl
            const targetX = d.hx + ux * force - uy * force * 0.28;
            const targetY = d.hy + uy * force + ux * force * 0.28;

            d.vx += (targetX - d.x) * 0.14;
            d.vy += (targetY - d.y) * 0.14;

            targetMix = norm;
            targetR = baseRadius + (maxRadius - baseRadius) * Math.pow(norm, 1.15);
          } else {
            const restX = d.hx + Math.sin(t + d.phase) * 1.2;
            const restY = d.hy + Math.cos(t + d.phase) * 1.2;
            d.vx += (restX - d.x) * 0.08;
            d.vy += (restY - d.y) * 0.08;
          }
        } else {
          const restX = d.hx + Math.sin(t + d.phase) * 1.2;
          const restY = d.hy + Math.cos(t + d.phase) * 1.2;
          d.vx += (restX - d.x) * 0.08;
          d.vy += (restY - d.y) * 0.08;
        }

        d.vx *= 0.8;
        d.vy *= 0.8;
        d.x += d.vx;
        d.y += d.vy;

        d.radius += (targetR - d.radius) * 0.18;
        d.mix += (targetMix - d.mix) * 0.18;

        // Blend from base dot color -> navy -> orange accent at high proximity
        const m = d.mix;
        let rCol;
        let gCol;
        let bCol;
        if (m < 0.55) {
          const k = m / 0.55;
          rCol = Math.round(baseRgb[0] + (activeRgb[0] - baseRgb[0]) * k);
          gCol = Math.round(baseRgb[1] + (activeRgb[1] - baseRgb[1]) * k);
          bCol = Math.round(baseRgb[2] + (activeRgb[2] - baseRgb[2]) * k);
        } else {
          const k = (m - 0.55) / 0.45;
          rCol = Math.round(activeRgb[0] + (accentRgb[0] - activeRgb[0]) * k);
          gCol = Math.round(activeRgb[1] + (accentRgb[1] - activeRgb[1]) * k);
          bCol = Math.round(activeRgb[2] + (accentRgb[2] - activeRgb[2]) * k);
        }
        const alpha = baseAlpha + (0.95 - baseAlpha) * Math.min(1, m * 1.3);

        ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(tick);
    };

    const handlePointerMove = (e) => {
      const rect = parent.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom
      ) {
        pointer.x = e.clientX - rect.left;
        pointer.y = e.clientY - rect.top;
        pointer.active = true;
      } else {
        pointer.active = false;
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    buildGrid();

    if (shouldReduceMotion) {
      drawStatic();
      const ro = new ResizeObserver(() => {
        buildGrid();
        drawStatic();
      });
      ro.observe(parent);
      return () => ro.disconnect();
    }

    const resizeObserver = new ResizeObserver(buildGrid);
    resizeObserver.observe(parent);

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        isVisible = Boolean(entry?.isIntersecting);
        if (isVisible && rafId === null) {
          rafId = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(parent);

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [
    spacing,
    baseRadius,
    maxRadius,
    influenceRadius,
    baseRgb,
    baseAlpha,
    accentRgb,
    activeRgb,
    shouldReduceMotion,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 z-0 ${className}`}
    />
  );
};
