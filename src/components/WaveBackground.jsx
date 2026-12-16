import React, { useEffect, useRef } from "react";

/**
 * WaveBackground
 * -----------------------------------------------------------------------------
 * A live quantum interference field. I superpose several plane waves and
 * color-map the resulting probability density |ψ|² = Re² + Im². The waves'
 * phases advance and their k-vectors slowly rotate. The feeling of standing
 * inside an evolving wavefunction.
 * -----------------------------------------------------------------------------
 */
const WaveBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    const reduce =
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Tiny internal buffer
    const MAX_PIXELS = 14000;
    let W = 1, H = 1, img = null;
    let raf = 0, last = 0, t = 0;

    const resize = () => {
      const aspect = window.innerWidth / Math.max(1, window.innerHeight);
      H = Math.max(1, Math.round(Math.sqrt(MAX_PIXELS / aspect)));
      W = Math.max(1, Math.round(H * aspect));
      canvas.width = W;
      canvas.height = H;
      img = ctx.createImageData(W, H);
    };

    // Four plane waves
    const waves = [
      { k: 5.0, dir: 0.4, spin: 0.013, w: 0.55, phase: 0.0 },
      { k: 6.3, dir: 2.1, spin: -0.009, w: 0.80, phase: 1.7 },
      { k: 4.1, dir: 3.7, spin: 0.017, w: 1.05, phase: 3.1 },
      { k: 7.0, dir: 5.2, spin: -0.012, w: 0.70, phase: 5.0 },
    ];
    const N = waves.length;
    const kx = new Float32Array(N);
    const ky = new Float32Array(N);
    const wt = new Float32Array(N);

    const draw = () => {
      for (let i = 0; i < N; i++) {
        const wv = waves[i];
        const ang = wv.dir + wv.spin * t;
        kx[i] = Math.cos(ang) * wv.k;
        ky[i] = Math.sin(ang) * wv.k;
        wt[i] = wv.w * t + wv.phase;
      }
      const breathe = 0.82 + 0.18 * Math.sin(t * 0.16);

      const data = img.data;
      for (let y = 0; y < H; y++) {
        const ny = y / H;
        const cy = ny - 0.5;
        for (let x = 0; x < W; x++) {
          const nx = x / W;
          const cx = nx - 0.5;
          let re = 0, im = 0;
          for (let i = 0; i < N; i++) {
            const ph = kx[i] * nx + ky[i] * ny + wt[i];
            re += Math.cos(ph);
            im += Math.sin(ph);
          }
          let d = (re * re + im * im) / (N * N);
          d = d * d * breathe;

          const vig = 1 - Math.min(1, (cx * cx + cy * cy) * 1.3);

          const idx = (y * W + x) << 2;
          // deep obsidian-lilac vacuum -> muted lilac matching #CBBFFF / #D9CFFF
          data[idx] = vig * (16 + d * 84);      // R
          data[idx + 1] = vig * (13 + d * 72);  // G
          data[idx + 2] = vig * (24 + d * 114); // B
          data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (now - last < 33) return; // ~30fps is plenty for a soft, blurred field
      last = now;
      t += 0.02;
      draw();
    };

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else if (!reduce) {
        last = 0;
        raf = requestAnimationFrame(loop);
      }
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);

    if (reduce) {
      draw();
    } else {
      raf = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0"
      style={{
        width: "100vw",
        height: "100dvh",
        // upscaling a tiny buffer + blur 
        filter: "blur(16px) saturate(1.1)",
        transform: "scale(1.1)",
        pointerEvents: "none",
      }}
    />
  );
};

export default WaveBackground;
