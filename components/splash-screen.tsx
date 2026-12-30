"use client";

import { useEffect, useState } from "react";

export function SplashScreen() {
  const [phase, setPhase] = useState<"enter" | "exit" | "done">("enter");

  useEffect(() => {
    try {
      if (sessionStorage.getItem("viajar_splash_seen")) {
        setPhase("done");
        return;
      }
      sessionStorage.setItem("viajar_splash_seen", "1");
    } catch {
      // ignore storage errors
    }

    // 3s total duration: 2.4s loading + 0.6s smooth exit fade
    const exitTimer = setTimeout(() => setPhase("exit"), 2400);
    const doneTimer = setTimeout(() => setPhase("done"), 3000);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className={`viajar-splash ${phase === "exit" ? "is-exiting" : ""}`}
      aria-hidden="true"
    >
      <img
        src="/images/viajar-splash.jpg"
        alt=""
        className="viajar-splash-bg"
      />
      <div className="viajar-splash-scrim" />

      <div className="viajar-splash-mobile-logo">
        <img src="/images/viajar-logo.png" alt="ViajAR" />
        <span>LA RUTA SE DISFRUTA EN COMPAÑÍA</span>
      </div>

      <div className="viajar-splash-loader">
        <div className="viajar-splash-label">CARGANDO RUTA…</div>
        <div className="viajar-splash-track">
          <div className="viajar-splash-fill" />
        </div>
      </div>
    </div>
  );
}
