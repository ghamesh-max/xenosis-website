import React, { useEffect, useRef } from 'react';

interface TrailLine {
  path: Path2D;
  pathLength: number;
  dashRatio: number;
  speedRatio: number;
  dash: number;
  speed: number;
  pos: number;
  opacity: number;
  isPale: boolean;
}

function approximateCubicBezierLength(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  x3: number,
  y3: number,
  steps = 40
): number {
  let length = 0;
  let prevX = x0;
  let prevY = y0;

  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const mt = 1 - t;
    const mt2 = mt * mt;
    const t2 = t * t;

    const x = mt2 * mt * x0 + 3 * mt2 * t * x1 + 3 * mt * t2 * x2 + t2 * t * x3;
    const y = mt2 * mt * y0 + 3 * mt2 * t * y1 + 3 * mt * t2 * y2 + t2 * t * y3;

    length += Math.hypot(x - prevX, y - prevY);
    prevX = x;
    prevY = y;
  }

  return length;
}

function buildLines(width: number, height: number, existing: TrailLine[]): TrailLine[] {
  const count = width < 768 ? 12 : 24;
  const cx = width / 2;
  const canPreserve = existing.length === count;
  const lines: TrailLine[] = [];

  for (let i = 0; i < count; i++) {
    const u = count > 1 ? -1 + (2 * i) / (count - 1) : 0;

    const p0x = cx + u * width * 0.9;
    const p0y = height * (1.1 - 0.35 * u * u);
    const p1x = cx + u * width * 0.42;
    const p1y = height * (0.65 - 0.15 * u * u);
    const p2x = cx + u * width * 0.13;
    const p2y = height * 0.35;
    const p3x = cx + u * width * 0.09;
    const p3y = 0;

    const path = new Path2D();
    path.moveTo(p0x, p0y);
    path.bezierCurveTo(p1x, p1y, p2x, p2y, p3x, p3y);

    const pathLength = approximateCubicBezierLength(
      p0x,
      p0y,
      p1x,
      p1y,
      p2x,
      p2y,
      p3x,
      p3y
    );

    const prev = canPreserve ? existing[i] : null;
    const dashRatio = prev ? prev.dashRatio : 0.03 + Math.random() * 0.04;
    const speedRatio = prev ? prev.speedRatio : 0.2 + Math.random() * 0.6;
    const isPale = prev ? prev.isPale : i % 5 === 2;
    const opacity = prev
      ? prev.opacity
      : isPale
        ? 0.18 + Math.random() * 0.16
        : 0.35 + Math.random() * 0.5;

    const dash = dashRatio * width;
    const speed = speedRatio * width;
    const cycle = pathLength + dash;

    let pos: number;
    if (prev && prev.pathLength + prev.dash > 0) {
      const progress = prev.pos / (prev.pathLength + prev.dash);
      pos = progress * cycle;
    } else {
      pos = Math.random() * cycle;
    }

    lines.push({
      path,
      pathLength,
      dashRatio,
      speedRatio,
      dash,
      speed,
      pos,
      opacity,
      isPale,
    });
  }

  return lines;
}

export const LightTrails: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cssAccent = getComputedStyle(document.documentElement)
      .getPropertyValue('--color-brand-red')
      .trim();
    const accentColor = cssAccent || '#E50914';

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionQuery.matches;
    let isInView = true;
    let isTabVisible = document.visibilityState !== 'hidden';

    let width = 0;
    let height = 0;
    let dpr = 1;
    let lines: TrailLine[] = [];
    let fadeGradient: CanvasGradient | null = null;
    let fadeCenterX = 0;
    let fadeCenterY = 0;
    let fadeScaleX = 1;
    let fadeScaleY = 1;

    let rafId: number | null = null;
    let lastTime: number | null = null;

    const buildFadeMask = () => {
      const isMobile = width < 768;
      fadeCenterX = isMobile ? width * 0.48 : width * 0.34;
      fadeCenterY = isMobile ? height * 0.48 : height * 0.5;
      fadeScaleX = isMobile ? width * 0.58 : width * 0.46;
      fadeScaleY = isMobile ? height * 0.4 : height * 0.46;

      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.94)');
      grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.78)');
      grad.addColorStop(0.82, 'rgba(0, 0, 0, 0.25)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      fadeGradient = grad;
    };

    const renderFrame = () => {
      if (width <= 0 || height <= 0) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      // 1. Subtle perspective rails
      ctx.save();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
      ctx.setLineDash([]);
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;

      for (let i = 0; i < lines.length; i++) {
        ctx.stroke(lines[i].path);
      }
      ctx.restore();

      // 2. Traveling glowing streaks
      ctx.save();
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        ctx.setLineDash([line.dash, line.pathLength + line.dash]);
        ctx.lineDashOffset = line.dash - line.pos;
        ctx.globalAlpha = line.opacity;

        if (line.isPale) {
          ctx.strokeStyle = '#f3f4f6';
          ctx.shadowColor = 'rgba(255, 255, 255, 0.75)';
          ctx.shadowBlur = 6;
        } else {
          ctx.strokeStyle = accentColor;
          ctx.shadowColor = accentColor;
          ctx.shadowBlur = 8;
        }

        ctx.stroke(line.path);
      }
      ctx.restore();

      // 3. Soft vignette mask behind headline & CTA buttons so text remains crisp
      if (fadeGradient && fadeScaleX > 0 && fadeScaleY > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
        ctx.translate(fadeCenterX, fadeCenterY);
        ctx.scale(fadeScaleX, fadeScaleY);
        ctx.fillStyle = fadeGradient;
        ctx.beginPath();
        ctx.arc(0, 0, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = null;
    };

    const tick = (now: number) => {
      if (prefersReducedMotion || !isInView || !isTabVisible) {
        rafId = null;
        lastTime = null;
        return;
      }

      if (lastTime === null) {
        lastTime = now;
      }

      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(Math.max(rawDt, 0), 0.05);
      lastTime = now;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const cycle = line.pathLength + line.dash;
        line.pos += line.speed * dt;
        if (line.pos >= cycle) {
          line.pos -= cycle;
        }
      }

      renderFrame();
      rafId = requestAnimationFrame(tick);
    };

    const syncLoop = () => {
      if (!prefersReducedMotion && isInView && isTabVisible && width > 0 && height > 0) {
        if (rafId === null) {
          lastTime = null;
          rafId = requestAnimationFrame(tick);
        }
      } else {
        stopLoop();
      }
    };

    const handleResize = (nextWidth: number, nextHeight: number) => {
      const roundedW = Math.round(nextWidth);
      const roundedH = Math.round(nextHeight);
      if (roundedW <= 0 || roundedH <= 0) return;

      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (roundedW === width && roundedH === height && nextDpr === dpr) return;

      width = roundedW;
      height = roundedH;
      dpr = nextDpr;

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      lines = buildLines(width, height, lines);
      buildFadeMask();
      renderFrame();
      syncLoop();
    };

    const initialRect = container.getBoundingClientRect();
    handleResize(initialRect.width, initialRect.height);

    const resizeObserver = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      handleResize(entry.contentRect.width, entry.contentRect.height);
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        isInView = entry.isIntersecting;
        syncLoop();
      },
      { threshold: 0 }
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = document.visibilityState !== 'hidden';
      syncLoop();
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        stopLoop();
        renderFrame();
      } else {
        syncLoop();
      }
    };
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      stopLoop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-[5] pointer-events-none overflow-hidden"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
};
