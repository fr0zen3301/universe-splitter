import React, { useEffect, useRef } from "react";

function makeFlake(w, h, randomY) {
  const r = 1 + Math.random() * 2.4;
  return {
    x: Math.random() * w,
    y: randomY ? Math.random() * h : -r * 3,
    r,
    vy: 16 + r * 11 + Math.random() * 14,
    swayAmp: 8 + Math.random() * 18,
    swaySpeed: 0.4 + Math.random() * 0.8,
    swayPhase: Math.random() * Math.PI * 2,
    opacity: 0.22 + Math.random() * 0.45,
    lilac: Math.random() < 0.35,
    crystal: r > 2.6,
    rot: Math.random() * Math.PI,
    rotSpeed: (Math.random() - 0.5) * 0.6,
  };
}

function drawCrystal(ctx, x, y, r, rot) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI) / 3;
    const dx = Math.cos(a) * r * 1.45;
    const dy = Math.sin(a) * r * 1.45;
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
  }
  ctx.stroke();
  ctx.restore();
}

/**
 * Snowfall
 * -----------------------------------------------------------------------------
 * Subtle LeetCode-style wintertime snowfall overlay. Non-interactive, pauses
 * when the tab is hidden, and uses white + lilac (#D9CFFF) flakes to match the
 * app palette.
 * -----------------------------------------------------------------------------
 */
const Snowfall = ({ enabled = true }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let W = window.innerWidth;
    let H = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let flakes = [];
    let raf = 0;
    let last = 0;
    let t = 0;

    const resize = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      canvas.style.width = `${W}px`;
      canvas.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const targetCount = Math.min(90, Math.max(35, Math.round(W / 18)));
      while (flakes.length < targetCount) {
        flakes.push(makeFlake(W, H, true));
      }
      if (flakes.length > targetCount) {
        flakes.length = targetCount;
      }
    };

    const step = (now) => {
      raf = requestAnimationFrame(step);
      if (document.hidden) return;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
      last = now;
      t += dt;

      ctx.clearRect(0, 0, W, H);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.rot += f.rotSpeed * dt;
        const x = f.x + Math.sin(t * f.swaySpeed + f.swayPhase) * f.swayAmp;

        if (f.y - f.r * 2 > H) {
          flakes[i] = makeFlake(W, H, false);
          continue;
        }

        const color = f.lilac
          ? `rgba(217, 207, 255, ${f.opacity})`
          : `rgba(255, 255, 255, ${f.opacity})`;

        if (f.crystal) {
          ctx.strokeStyle = color;
          drawCrystal(ctx, x, f.y, f.r, f.rot);
        } else {
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        last = 0;
        raf = requestAnimationFrame(step);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-20 pointer-events-none"
    />
  );
};

export default Snowfall;
