"use client";

import { useEffect, useState } from "react";

const STATUS_STEPS = [
  "ENCENDIENDO TABLERO TFT",
  "CALIBRANDO GPS DE RUTA",
  "CONECTANDO SALIDAS ABIERTAS",
  "VERIFICANDO CLIMA Y VIENTO",
  "LISTO · ¡BUEN CAMINO!",
];

export function SplashScreen() {
  const [phase, setPhase] = useState<"active" | "exit" | "done">("active");
  const [pct, setPct] = useState(0);
  const [stepIdx, setStepIdx] = useState(0);

  useEffect(() => {
    // Runs on every visit and refresh — 5 seconds total (4.3s load + 0.7s exit)
    const totalLoadMs = 4300;
    const totalExitMs = 5000;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const raw = Math.min(1, elapsed / totalLoadMs);
      // Smooth ease-out cubic progression
      const eased = 1 - Math.pow(1 - raw, 2.2);
      const value = Math.min(100, Math.round(eased * 100));
      setPct(value);
      const nextStep = Math.min(
        STATUS_STEPS.length - 1,
        Math.floor(raw * STATUS_STEPS.length)
      );
      setStepIdx(nextStep);

      if (elapsed < totalLoadMs) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    const exitTimer = setTimeout(() => setPhase("exit"), totalLoadMs);
    const doneTimer = setTimeout(() => setPhase("done"), totalExitMs);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  // SVG tachometer arc math (220° sweep)
  const radius = 92;
  const circumference = 2 * Math.PI * radius;
  const arcLen = circumference * (220 / 360);
  const dashOffset = arcLen * (1 - pct / 100);

  return (
    <div
      className={`vjs-root ${phase === "exit" ? "is-exiting" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Cargando ViajAR"
    >
      {/* Background atmospheric glow + perspective highway grid */}
      <div className="vjs-glow" aria-hidden="true" />
      <div className="vjs-grid-floor" aria-hidden="true" />

      {/* Top telemetry bar */}
      <div className="vjs-topbar" aria-hidden="true">
        <span>
          <i className="vjs-live-dot" /> SYS · ONLINE
        </span>
        <span>32° 59&apos; S — 68° 50&apos; W</span>
        <span>ARG · 2026</span>
      </div>

      {/* Centerpiece: Animated Tachometer Arc + ViajAR Logo + Winding Highway */}
      <div className="vjs-center">
        <div className="vjs-dial-wrap" aria-hidden="true">
          <svg viewBox="0 0 220 220" className="vjs-dial-svg">
            <defs>
              <linearGradient id="vjsArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#DC2626" />
                <stop offset="65%" stopColor="#F87171" />
                <stop offset="100%" stopColor="#FFFFFF" />
              </linearGradient>
              <filter id="vjsGlow" x="-25%" y="-25%" width="150%" height="150%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Outer dashed compass ring */}
            <circle
              cx="110"
              cy="110"
              r="104"
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="1"
              strokeDasharray="3 7"
              className="vjs-compass-ring"
            />
            {/* Track */}
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${arcLen} ${circumference}`}
              transform="rotate(160 110 110)"
            />
            {/* Animated Sweep */}
            <circle
              cx="110"
              cy="110"
              r={radius}
              fill="none"
              stroke="url(#vjsArcGrad)"
              strokeWidth="5"
              strokeLinecap="round"
              strokeDasharray={`${arcLen} ${circumference}`}
              strokeDashoffset={dashOffset}
              transform="rotate(160 110 110)"
              filter="url(#vjsGlow)"
            />
          </svg>

          <div className="vjs-logo-slot">
            <img src="/images/viajar-logo.png" alt="ViajAR" className="vjs-logo" />
            <div className="vjs-pct">
              <strong>{String(pct).padStart(3, "0")}</strong>
              <span>%</span>
            </div>
          </div>
        </div>

        {/* Animated mountain highway SVG drawing itself */}
        <div className="vjs-highway-wrap" aria-hidden="true">
          <svg viewBox="0 0 360 54" className="vjs-highway-svg">
            <path
              d="M8 40 C 70 40, 88 12, 165 24 S 265 44, 352 14"
              fill="none"
              stroke="rgba(255,255,255,0.14)"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M8 40 C 70 40, 88 12, 165 24 S 265 44, 352 14"
              fill="none"
              stroke="#EF4444"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="6 9"
              className="vjs-highway-dash"
            />
            <circle cx="8" cy="40" r="3.5" fill="#71717A" />
            <circle cx="165" cy="24" r="3.5" fill="#FFFFFF" />
            <circle cx="352" cy="14" r="4.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="1.5" />
          </svg>
        </div>

        <p className="vjs-tagline">La ruta se disfruta en compañía</p>
      </div>

      {/* Bottom Loader Status */}
      <div className="vjs-bottom">
        <div className="vjs-status-row">
          <span className="vjs-status-text">{STATUS_STEPS[stepIdx]}</span>
          <span className="vjs-status-code">RN 40 · GPS</span>
        </div>
        <div className="vjs-track">
          <div className="vjs-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}
