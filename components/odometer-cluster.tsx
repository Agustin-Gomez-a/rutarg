"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type ClusterStyle = "ktm" | "ducati" | "bmw" | "royalenfield";
type RideMode = "STREET" | "SPORT" | "OFFROAD" | "RALLY";

const CLUSTER_META: Record<
  ClusterStyle,
  { label: string; brand: string; accent: string; bg: string; desc: string }
> = {
  ktm: {
    label: "KTM TFT",
    brand: "READY TO RACE",
    accent: "#FF6600",
    bg: "#0B0B0D",
    desc: "Estilo KTM 890/1290 Adventure & Duke TFT",
  },
  ducati: {
    label: "Ducati Track",
    brand: "CORSE TELEMETRY",
    accent: "#EF4444",
    bg: "#070709",
    desc: "Estilo Panigale / Multistrada V4",
  },
  bmw: {
    label: "BMW Pure Ride",
    brand: "MOTORRAD TFT",
    accent: "#38BDF8",
    bg: "#090F1A",
    desc: "Estilo GS 1300 / S1000RR Widescreen",
  },
  royalenfield: {
    label: "Royal Enfield",
    brand: "NEO-RETRO",
    accent: "#F59E0B",
    bg: "#110E0A",
    desc: "Estilo Himalayan 450 / Tripper Circular",
  },
};

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function OdometerCluster() {
  const [style, setStyle] = useState<ClusterStyle>("ktm");
  const [rideMode, setRideMode] = useState<RideMode>("STREET");
  const [gpsActive, setGpsActive] = useState(false);
  const [simActive, setSimActive] = useState(false);
  const [gpsError, setGpsError] = useState("");

  const [speedKmh, setSpeedKmh] = useState(0);
  const [maxSpeedKmh, setMaxSpeedKmh] = useState(0);
  const [odoKm, setOdoKm] = useState(12480.4);
  const [tripAKm, setTripAKm] = useState(0);
  const [tripBKm, setTripBKm] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const lastPosRef = useRef<{ lat: number; lon: number } | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Load persisted odometer from localStorage
  useEffect(() => {
    try {
      const savedOdo = localStorage.getItem("rutarg_odo_km");
      const savedTripA = localStorage.getItem("rutarg_trip_a_km");
      const savedTripB = localStorage.getItem("rutarg_trip_b_km");
      const savedStyle = localStorage.getItem("rutarg_cluster_style") as ClusterStyle | null;
      if (savedOdo) setOdoKm(parseFloat(savedOdo) || 12480.4);
      if (savedTripA) setTripAKm(parseFloat(savedTripA) || 0);
      if (savedTripB) setTripBKm(parseFloat(savedTripB) || 0);
      if (savedStyle && CLUSTER_META[savedStyle]) setStyle(savedStyle);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("rutarg_odo_km", odoKm.toFixed(2));
      localStorage.setItem("rutarg_trip_a_km", tripAKm.toFixed(2));
      localStorage.setItem("rutarg_trip_b_km", tripBKm.toFixed(2));
      localStorage.setItem("rutarg_cluster_style", style);
    } catch {
      // ignore storage errors
    }
  }, [odoKm, tripAKm, tripBKm, style]);

  // Elapsed timer when GPS or Sim is active
  useEffect(() => {
    if (!gpsActive && !simActive) return;
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [gpsActive, simActive]);

  // Simulator mode
  useEffect(() => {
    if (!simActive) return;
    const interval = setInterval(() => {
      setSpeedKmh((prev) => {
        const target = 65 + Math.sin(Date.now() / 2500) * 35 + (Math.random() - 0.5) * 8;
        const next = Math.max(0, Math.min(165, Math.round(prev + (target - prev) * 0.25)));
        setMaxSpeedKmh((m) => Math.max(m, next));
        const deltaKm = next / 3600;
        setOdoKm((o) => o + deltaKm);
        setTripAKm((a) => a + deltaKm);
        setTripBKm((b) => b + deltaKm);
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [simActive]);

  function startGps() {
    setGpsError("");
    if (!("geolocation" in navigator)) {
      setGpsError("Tu navegador no soporta GPS.");
      return;
    }
    setSimActive(false);
    setGpsActive(true);
    lastPosRef.current = null;
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, speed } = pos.coords;
        const kmh = speed !== null && speed >= 0 ? Math.round(speed * 3.6) : 0;
        setSpeedKmh(kmh);
        setMaxSpeedKmh((m) => Math.max(m, kmh));

        if (lastPosRef.current) {
          const dist = haversineKm(
            lastPosRef.current.lat,
            lastPosRef.current.lon,
            latitude,
            longitude
          );
          if (dist > 0.003 && dist < 2) {
            setOdoKm((o) => o + dist);
            setTripAKm((a) => a + dist);
            setTripBKm((b) => b + dist);
          }
        }
        lastPosRef.current = { lat: latitude, lon: longitude };
      },
      (err) => {
        setGpsError(`Error GPS: ${err.message}`);
        setGpsActive(false);
      },
      { enableHighAccuracy: true, maximumAge: 1000, timeout: 10000 }
    );
  }

  function stopTracking() {
    if (watchIdRef.current !== null && "geolocation" in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGpsActive(false);
    setSimActive(false);
    setSpeedKmh(0);
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement && containerRef.current) {
      containerRef.current.requestFullscreen().catch(() => {});
    } else if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
  }

  const meta = CLUSTER_META[style];
  const avgSpeed = elapsedSec > 0 ? Math.round((tripAKm / elapsedSec) * 3600) : 0;
  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
  const secs = String(elapsedSec % 60).padStart(2, "0");
  const estimatedGear =
    speedKmh === 0 ? "N" : speedKmh < 25 ? "1" : speedKmh < 48 ? "2" : speedKmh < 75 ? "3" : speedKmh < 105 ? "4" : speedKmh < 135 ? "5" : "6";
  const rpmBars = 16;
  const activeBars = Math.min(rpmBars, Math.max(1, Math.round((speedKmh / 160) * rpmBars)));

  return (
    <div
      ref={containerRef}
      style={{
        minHeight: "100vh",
        background: meta.bg,
        color: "#F9FAFB",
        padding: "1.25rem",
        fontFamily: "system-ui, -apple-system, sans-serif",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
      }}
    >
      {/* Top Bar */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <Link
            href="/mi-garage"
            style={{
              color: "#9CA3AF",
              textDecoration: "none",
              fontSize: "0.875rem",
              border: "1px solid #374151",
              padding: "0.4rem 0.75rem",
              borderRadius: "8px",
            }}
          >
            ← Volver
          </Link>
          <div>
            <div style={{ fontSize: "0.7rem", letterSpacing: "0.14em", color: meta.accent, fontWeight: 700 }}>
              RUTARG · {meta.brand}
            </div>
            <div style={{ fontSize: "0.85rem", color: "#9CA3AF" }}>{meta.desc}</div>
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
          {(Object.keys(CLUSTER_META) as ClusterStyle[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => setStyle(key)}
              style={{
                padding: "0.45rem 0.85rem",
                borderRadius: "8px",
                border: style === key ? `2px solid ${CLUSTER_META[key].accent}` : "1px solid #374151",
                background: style === key ? `${CLUSTER_META[key].accent}22` : "#111827",
                color: style === key ? "#FFFFFF" : "#9CA3AF",
                fontWeight: 600,
                fontSize: "0.8rem",
                cursor: "pointer",
              }}
            >
              {CLUSTER_META[key].label}
            </button>
          ))}
          <button
            type="button"
            onClick={toggleFullscreen}
            style={{
              padding: "0.45rem 0.85rem",
              borderRadius: "8px",
              border: "1px solid #374151",
              background: "#1F2937",
              color: "#F9FAFB",
              fontSize: "0.8rem",
              cursor: "pointer",
            }}
          >
            ⛶ Pantalla completa
          </button>
        </div>
      </div>

      {/* Main Cluster Display */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          border: `2px solid ${meta.accent}55`,
          borderRadius: style === "royalenfield" ? "999px" : "20px",
          maxWidth: style === "royalenfield" ? "520px" : "960px",
          width: "100%",
          margin: "0 auto",
          padding: style === "royalenfield" ? "2.5rem" : "1.75rem",
          background:
            style === "ktm"
              ? "linear-gradient(160deg, #141418 0%, #09090B 100%)"
              : style === "ducati"
              ? "linear-gradient(160deg, #18090B 0%, #050507 100%)"
              : style === "bmw"
              ? "linear-gradient(160deg, #0F172A 0%, #060B14 100%)"
              : "radial-gradient(circle, #1C160E 0%, #0A0805 100%)",
          boxShadow: `0 0 40px ${meta.accent}1A`,
        }}
      >
        {/* Top RPM / Rev Bar */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#9CA3AF", marginBottom: "0.4rem" }}>
            <span>RPM / CARGA</span>
            <span style={{ color: meta.accent, fontWeight: 700 }}>{rideMode}</span>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${rpmBars}, 1fr)`, gap: "4px", height: "14px" }}>
            {Array.from({ length: rpmBars }).map((_, i) => {
              const isLit = i < activeBars;
              const isRedline = i >= rpmBars - 3;
              return (
                <div
                  key={i}
                  style={{
                    borderRadius: "2px",
                    background: isLit ? (isRedline ? "#EF4444" : meta.accent) : "#1F2937",
                    transition: "background 0.15s ease",
                  }}
                />
              );
            })}
          </div>
        </div>

        {/* Center Speed + Gear */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "2rem", padding: "2rem 0" }}>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                fontSize: "clamp(4.5rem, 12vw, 7.5rem)",
                fontWeight: 900,
                lineHeight: 0.95,
                letterSpacing: "-0.04em",
                fontVariantNumeric: "tabular-nums",
                color: "#FFFFFF",
              }}
            >
              {speedKmh}
            </div>
            <div style={{ fontSize: "0.95rem", letterSpacing: "0.2em", color: meta.accent, fontWeight: 700, marginTop: "0.35rem" }}>
              KM/H
            </div>
          </div>

          <div
            style={{
              border: `2px solid ${meta.accent}`,
              borderRadius: "14px",
              padding: "0.75rem 1.25rem",
              textAlign: "center",
              background: `${meta.accent}14`,
            }}
          >
            <div style={{ fontSize: "0.65rem", color: "#9CA3AF", letterSpacing: "0.12em" }}>MARCHA</div>
            <div style={{ fontSize: "2.5rem", fontWeight: 800, color: estimatedGear === "N" ? "#22C55E" : "#FFFFFF" }}>
              {estimatedGear}
            </div>
          </div>
        </div>

        {/* Bottom ODO & Trip Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
            gap: "0.75rem",
            borderTop: "1px solid #1F2937",
            paddingTop: "1rem",
          }}
        >
          <div style={{ background: "#11182788", padding: "0.75rem", borderRadius: "10px" }}>
            <div style={{ fontSize: "0.7rem", color: "#9CA3AF", letterSpacing: "0.1em" }}>ODÓMETRO (ODO)</div>
            <div style={{ fontSize: "1.35rem", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
              {odoKm.toFixed(1)} <span style={{ fontSize: "0.75rem", color: meta.accent }}>km</span>
            </div>
          </div>

          <div style={{ background: "#11182788", padding: "0.75rem", borderRadius: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "#9CA3AF" }}>
              <span>TRIP 1</span>
              <button
                type="button"
                onClick={() => setTripAKm(0)}
                style={{ background: "none", border: "none", color: meta.accent, cursor: "pointer", fontSize: "0.7rem", padding: 0 }}
              >
                Reset
              </button>
            </div>
            <div style={{ fontSize: "1.35rem", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
              {tripAKm.toFixed(2)} <span style={{ fontSize: "0.75rem", color: meta.accent }}>km</span>
            </div>
          </div>

          <div style={{ background: "#11182788", padding: "0.75rem", borderRadius: "10px" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.7rem", color: "#9CA3AF" }}>
              <span>TRIP 2</span>
              <button
                type="button"
                onClick={() => setTripBKm(0)}
                style={{ background: "none", border: "none", color: meta.accent, cursor: "pointer", fontSize: "0.7rem", padding: 0 }}
              >
                Reset
              </button>
            </div>
            <div style={{ fontSize: "1.35rem", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
              {tripBKm.toFixed(2)} <span style={{ fontSize: "0.75rem", color: meta.accent }}>km</span>
            </div>
          </div>

          <div style={{ background: "#11182788", padding: "0.75rem", borderRadius: "10px" }}>
            <div style={{ fontSize: "0.7rem", color: "#9CA3AF", letterSpacing: "0.1em" }}>MÁX / PROM / TIEMPO</div>
            <div style={{ fontSize: "1.1rem", fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>
              {maxSpeedKmh} / {avgSpeed} <span style={{ fontSize: "0.75rem", color: "#9CA3AF" }}>· {mins}:{secs}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Footer */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", alignItems: "center", gap: "0.75rem" }}>
        {!gpsActive ? (
          <button
            type="button"
            onClick={startGps}
            style={{
              padding: "0.7rem 1.4rem",
              borderRadius: "10px",
              border: "none",
              background: meta.accent,
              color: "#000000",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            ▶ Iniciar GPS en vivo
          </button>
        ) : (
          <button
            type="button"
            onClick={stopTracking}
            style={{
              padding: "0.7rem 1.4rem",
              borderRadius: "10px",
              border: "none",
              background: "#EF4444",
              color: "#FFFFFF",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            ■ Detener GPS
          </button>
        )}

        <button
          type="button"
          onClick={() => {
            if (simActive) stopTracking();
            else {
              stopTracking();
              setSimActive(true);
            }
          }}
          style={{
            padding: "0.7rem 1.2rem",
            borderRadius: "10px",
            border: "1px solid #374151",
            background: simActive ? "#22C55E22" : "#111827",
            color: simActive ? "#22C55E" : "#D1D5DB",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {simActive ? "Simulador activo (Detener)" : "Probar modo simulador"}
        </button>

        <div style={{ display: "flex", gap: "0.35rem" }}>
          {(["STREET", "SPORT", "OFFROAD", "RALLY"] as RideMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setRideMode(m)}
              style={{
                padding: "0.5rem 0.75rem",
                borderRadius: "8px",
                border: rideMode === m ? `1px solid ${meta.accent}` : "1px solid #374151",
                background: rideMode === m ? `${meta.accent}22` : "transparent",
                color: rideMode === m ? "#FFFFFF" : "#9CA3AF",
                fontSize: "0.75rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      {gpsError && <p style={{ textAlign: "center", color: "#F87171", fontSize: "0.875rem" }}>{gpsError}</p>}
    </div>
  );
}
