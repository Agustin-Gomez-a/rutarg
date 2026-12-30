"use client";

import { useEffect, useRef, useState } from "react";

type TrailPoint = { x: number; y: number; born: number };

export type HeroRouteSlide = {
  id: string;
  label: string;
  coords: string;
  imageSrc: string;
};

const DEFAULT_SLIDES: HeroRouteSlide[] = [
  { id: "potrerillos", label: "POTRERILLOS · MZA", coords: "32° 59' S", imageSrc: "/images/potrerillos.jpg" },
  { id: "cafayate", label: "CAFAYATE · RN 68", coords: "26° 04' S", imageSrc: "/images/cafayate.jpg" },
  { id: "sierra", label: "SIERRA DE LA VENTANA", coords: "38° 08' S", imageSrc: "/images/sierra-ventana.jpg" },
];

export function HeroScratchReveal({
  slides = DEFAULT_SLIDES,
  durationMs = 2400,
  brushRadius = 115,
  children,
}: {
  slides?: HeroRouteSlide[];
  durationMs?: number;
  brushRadius?: number;
  children: React.ReactNode;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const trailRef = useRef<TrailPoint[]>([]);
  const imgsRef = useRef<Record<string, HTMLImageElement>>({});
  const activeIndexRef = useRef(0);

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    for (const slide of slides) {
      const img = new Image();
      img.onload = () => {
        imgsRef.current[slide.imageSrc] = img;
      };
      img.src = slide.imageSrc;
      if (img.complete && img.naturalWidth > 0) {
        imgsRef.current[slide.imageSrc] = img;
      }
    }
  }, [slides]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const maskCanvas = document.createElement("canvas");
    maskCanvasRef.current = maskCanvas;

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.floor(rect.width * dpr));
      const h = Math.max(1, Math.floor(rect.height * dpr));
      canvas.width = w;
      canvas.height = h;
      maskCanvas.width = w;
      maskCanvas.height = h;
    };

    resize();
    window.addEventListener("resize", resize);

    let rafId = 0;
    const render = (now: number) => {
      const ctx = canvas.getContext("2d");
      const mCtx = maskCanvas.getContext("2d");
      const currentSlide = slides[activeIndexRef.current];
      const img = currentSlide ? imgsRef.current[currentSlide.imageSrc] : undefined;

      if (ctx && mCtx) {
        const cw = canvas.width;
        const ch = canvas.height;
        ctx.clearRect(0, 0, cw, ch);

        trailRef.current = trailRef.current.filter((p) => now - p.born < durationMs);

        if (img && img.naturalWidth > 0 && trailRef.current.length > 0) {
          const dpr = Math.min(window.devicePixelRatio || 1, 2);

          // 1. Build smooth feathered alpha mask
          mCtx.clearRect(0, 0, cw, ch);
          for (const pt of trailRef.current) {
            const age = now - pt.born;
            const t = Math.max(0, 1 - age / durationMs);
            // Smooth ease-out fade curve
            const alpha = t * t;
            const r = brushRadius * dpr * (0.78 + 0.28 * (1 - t));
            const px = pt.x * dpr;
            const py = pt.y * dpr;

            const grad = mCtx.createRadialGradient(px, py, r * 0.12, px, py, r);
            grad.addColorStop(0, `rgba(255,255,255,${alpha.toFixed(3)})`);
            grad.addColorStop(0.55, `rgba(255,255,255,${(alpha * 0.72).toFixed(3)})`);
            grad.addColorStop(1, "rgba(255,255,255,0)");

            mCtx.fillStyle = grad;
            mCtx.beginPath();
            mCtx.arc(px, py, r, 0, Math.PI * 2);
            mCtx.fill();
          }

          // 2. Draw cover-fitted image, clipped smoothly by the feathered mask
          const imgRatio = img.naturalWidth / img.naturalHeight;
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

          ctx.save();
          ctx.drawImage(maskCanvas, 0, 0);
          ctx.globalCompositeOperation = "source-in";
          ctx.drawImage(img, offsetX, offsetY, drawW, drawH);
          ctx.restore();
        }
      }
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [brushRadius, durationMs, slides]);

  function pushPoint(clientX: number, clientY: number, el: HTMLDivElement) {
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const now = performance.now();
    const last = trailRef.current[trailRef.current.length - 1];
    if (!last || Math.hypot(x - last.x, y - last.y) > 6) {
      trailRef.current.push({ x, y, born: now });
      if (trailRef.current.length > 70) trailRef.current.shift();
    }
    if (!hasInteracted) setHasInteracted(true);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    pushPoint(e.clientX, e.clientY, e.currentTarget);
  }

  const activeSlide = slides[activeIndex];

  return (
    <div className="hero-visual-stack">
      <div
        ref={containerRef}
        className="hero-scratch-frame"
        onPointerMove={handlePointerMove}
        onPointerDown={handlePointerMove}
      >
        {children}
        <canvas ref={canvasRef} aria-hidden="true" className="hero-scratch-canvas" />
        <div className={`hero-scratch-hint ${hasInteracted ? "is-hidden" : ""}`} aria-hidden="true">
          <span className="scratch-dot" />
          DESLIZÁ PARA REVELAR
        </div>
      </div>

      <div className="visual-index">
        <div className="hero-route-tabs" role="tablist" aria-label="Elegir paisaje de vista previa">
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              className={`hero-route-tab ${idx === activeIndex ? "is-active" : ""}`}
              onClick={() => {
                setActiveIndex(idx);
                setHasInteracted(true);
                // Seed a soft reveal pulse in the center when switching routes
                const el = containerRef.current;
                if (el) {
                  const rect = el.getBoundingClientRect();
                  const now = performance.now();
                  trailRef.current.push(
                    { x: rect.width * 0.5, y: rect.height * 0.45, born: now },
                    { x: rect.width * 0.35, y: rect.height * 0.52, born: now - 120 },
                    { x: rect.width * 0.68, y: rect.height * 0.38, born: now - 240 }
                  );
                }
              }}
            >
              <span>0{idx + 1}</span>
            </button>
          ))}
        </div>
        <span className="visual-index-label">
          {activeSlide?.label} · {activeSlide?.coords}
        </span>
      </div>
    </div>
  );
}
