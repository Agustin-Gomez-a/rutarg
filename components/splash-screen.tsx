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

    const exitTimer = setTimeout(() => setPhase("exit"), 1800);
    const doneTimer = setTimeout(() => setPhase("done"), 2500);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "#09090B",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-end",
        paddingBottom: "3.5rem",
        opacity: phase === "exit" ? 0 : 1,
        transform: phase === "exit" ? "scale(1.03)" : "scale(1)",
        transition: "opacity 0.7s cubic-bezier(0.22, 1, 0.36, 1), transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)",
        pointerEvents: phase === "exit" ? "none" : "auto",
      }}
    >
      <img
        src="/images/viajar-splash.jpg"
        alt=""
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          animation: "viajarKenBurns 2.5s cubic-bezier(0.22, 1, 0.36, 1) forwards",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(to top, rgba(9,9,11,0.85) 0%, rgba(9,9,11,0.15) 45%, rgba(9,9,11,0.3) 100%)",
        }}
      />
      <div style={{ position: "relative", zIndex: 2, width: "min(320px, 80vw)", textAlign: "center" }}>
        <div
          style={{
            fontSize: "0.75rem",
            letterSpacing: "0.24em",
            color: "#E4E4E7",
            fontWeight: 700,
            marginBottom: "0.65rem",
          }}
        >
          CARGANDO RUTA…
        </div>
        <div style={{ height: "3px", width: "100%", background: "rgba(255,255,255,0.18)", borderRadius: "999px", overflow: "hidden" }}>
          <div
            style={{
              height: "100%",
              background: "#DC2626",
              animation: "viajarProgress 1.8s cubic-bezier(0.22, 1, 0.36, 1) forwards",
            }}
          />
        </div>
      </div>
      <style>{`
        @keyframes viajarKenBurns {
          from { transform: scale(1.06); }
          to { transform: scale(1); }
        }
        @keyframes viajarProgress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}
