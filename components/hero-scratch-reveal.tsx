"use client";

import { useEffect, useRef } from "react";

type TrailPoint = { x: number; y: number; born: number };

export function HeroScratchReveal({
  imageSrc = "/images/potrerillos.jpg",
  durationMs = 2000,
  brushRadius = 95,
  children,
}: {
  imageSrc?: string;
  durationMs?: number;
  brushRadius?: number;
  children: React.ReactNode;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailRef = useRef<TrailPoint[]>([]);
  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
    };
    img.src = imageSrc;
    if (img.complete) imgRef.current = img;
  }, [imageSrc]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
    };

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    const render = (now: number) => {
      const ctx = canvas.getContext("2d");
      const img = imgRef.current;
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Prune expired points
        trailRef.current = trailRef.current.filter((p) => now - p.born < durationMs);

        if (img && trailRef.current.length > 0) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const cw = canvas.width;
          const ch = canvas.height;

          // Cover-fit image dimensions
          const imgRatio = img.width / img.height;
          const canvasRatio = cw / ch;
          let drawW = cw;
          let drawH = ch;
          let offsetX = 0;
          let offsetY = 0;
          if (imgRatio > canvasRatio) {
            drawW = ch * imgRatio;
            offsetX = (cw - drawW) / 2;
          } else {
            drawH = cw / imgRatio;
            offsetY = (ch - drawH) / 2;
          }

          for (const pt of trailRef.current) {
            const age = now - pt.born;
            const alpha = Math.max(0, 1 - age / durationMs);
            const r = brushRadius * dpr * (0.85 + 0.15 * alpha);
            const px = pt.x * dpr;
            const py = pt.y * dpr;

            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.clip();
            ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
            ctx.restore();
          }
        }
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [brushRadius, durationMs]);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const now = performance.now();
    const last = trailRef.current[trailRef.current.length - 1];
    if (!last || Math.hypot(x - last.x, y - last.y) > 8) {
      trailRef.current.push({ x, y, born: now });
      if (trailRef.current.length > 60) trailRef.current.shift();
    }
  }

  return (
    <div
      ref={containerRef}
      onPointerMove={handlePointerMove}
      style={{ position: "relative", borderRadius: "inherit", overflow: "hidden" }}
    >
      {children}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          pointerEvents: "none",
          zIndex: 5,
        }}
      />
    </div>
  );
}
