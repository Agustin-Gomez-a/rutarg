"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

type ClusterStyle = "ktm" | "cfmoto" | "ducati" | "bmw" | "royalenfield";
type RideMode = "STREET" | "SPORT" | "OFFROAD" | "RALLY";

const CLUSTER_META: Record<
  ClusterStyle,
  { label: string; brand: string; accent: string; secondary: string; bg: string; desc: string }
> = {
  ktm: {
    label: "KTM TFT",
    brand: "READY TO RACE",
    accent: "#FF6600",
    secondary: "#FB923C",
    bg: "#09090B",
    desc: "Estilo KTM 890 / 1290 Adventure TFT",
  },
  cfmoto: {
    label: "CFMOTO TFT",
    brand: "CFMOTO 450MT / 800MT",
    accent: "#06B6D4",
    secondary: "#38BDF8",
    bg: "#070B10",
    desc: "Estilo CFMOTO MT Curved TFT",
  },
  ducati: {
    label: "Ducati Track",
    brand: "CORSE TELEMETRY",
    accent: "#EF4444",
    secondary: "#F87171",
    bg: "#070709",
    desc: "Estilo Panigale / Multistrada V4",
  },
  bmw: {
    label: "BMW Pure Ride",
    brand: "MOTORRAD TFT",
    accent: "#38BDF8",
    secondary: "#60A5FA",
    bg: "#080E1A",
    desc: "Estilo GS 1300 / S1000RR Widescreen",
  },
  royalenfield: {
    label: "Royal Enfield",
    brand: "HIMALAYAN TRIPPER",
    accent: "#F59E0B",
    secondary: "#FBBF24",
    bg: "#0E0B07",
    desc: "Estilo Himalayan 450 Circular TFT",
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
  const [displaySpeed, setDisplaySpeed] = useState(0);
  const [maxSpeedKmh, setMaxSpeedKmh] = useState(0);
  const [odoKm, setOdoKm] = useState(12480.4);
  const [serviceKm, setServiceKm] = useState(15000);
  const [bikeName, setBikeName] = useState("Mi Moto");
  const [configOpen, setConfigOpen] = useState(false);
  const [odoInput, setOdoInput] = useState("12480.4");
  const [serviceInput, setServiceInput] = useState("15000");
  const [bikeInput, setBikeInput] = useState("Mi Moto");
  const [tripAKm, setTripAKm] = useState(0);
  const [tripBKm, setTripBKm] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);

  const targetSpeedRef = useRef(0);
  const displaySpeedRef = useRef(0);
  const lastPosRef = useRef<{ lat: number; lon: number } | null>(null);
  const watchIdRef = useRef<number | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const savedOdo = localStorage.getItem("rutarg_odo_km");
      const savedService = localStorage.getItem("rutarg_service_km");
      const savedBike = localStorage.getItem("rutarg_bike_name");
      const savedTripA = localStorage.getItem("rutarg_trip_a_km");
      const savedTripB = localStorage.getItem("rutarg_trip_b_km");
      const savedStyle = localStorage.getItem("rutarg_cluster_style") as ClusterStyle | null;
      if (savedOdo) {
        const val = parseFloat(savedOdo) || 12480.4;
        setOdoKm(val);
        setOdoInput(String(val));
      }
      if (savedService) {
        const val = parseFloat(savedService) || 15000;
        setServiceKm(val);
        setServiceInput(String(val));
      }
      if (savedBike) {
        setBikeName(savedBike);
        setBikeInput(savedBike);
      }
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
      localStorage.setItem("rutarg_service_km", String(serviceKm));
      localStorage.setItem("rutarg_bike_name", bikeName);
      localStorage.setItem("rutarg_trip_a_km", tripAKm.toFixed(2));
      localStorage.setItem("rutarg_trip_b_km", tripBKm.toFixed(2));
      localStorage.setItem("rutarg_cluster_style", style);
    } catch {
      // ignore storage errors
    }
  }, [odoKm, serviceKm, bikeName, tripAKm, tripBKm, style]);

  useEffect(() => {
    targetSpeedRef.current = speedKmh;
  }, [speedKmh]);

  // 60fps time-based exponential smoothing for buttery-smooth needle, arc, and speed
  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const diff = targetSpeedRef.current - displaySpeedRef.current;
      if (Math.abs(diff) > 0.02) {
        const alpha = 1 - Math.exp(-dt * 5.5);
        displaySpeedRef.current += diff * alpha;
        setDisplaySpeed(displaySpeedRef.current);
      } else if (displaySpeedRef.current !== targetSpeedRef.current) {
        displaySpeedRef.current = targetSpeedRef.current;
        setDisplaySpeed(targetSpeedRef.current);
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    const kmToService = Math.round(serviceKm - odoKm);
  const serviceAlert = kmToService <= 500;

  function saveBikeConfig(e: React.FormEvent) {
    e.preventDefault();
    const parsedOdo = parseFloat(odoInput);
    const parsedService = parseFloat(serviceInput);
    if (!Number.isNaN(parsedOdo) && parsedOdo >= 0) setOdoKm(parsedOdo);
    if (!Number.isNaN(parsedService) && parsedService >= 0) setServiceKm(parsedService);
    if (bikeInput.trim()) setBikeName(bikeInput.trim());
    setConfigOpen(false);
  }

  return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!gpsActive && !simActive) return;
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
    const kmToService = Math.round(serviceKm - odoKm);
  const serviceAlert = kmToService <= 500;

  function saveBikeConfig(e: React.FormEvent) {
    e.preventDefault();
    const parsedOdo = parseFloat(odoInput);
    const parsedService = parseFloat(serviceInput);
    if (!Number.isNaN(parsedOdo) && parsedOdo >= 0) setOdoKm(parsedOdo);
    if (!Number.isNaN(parsedService) && parsedService >= 0) setServiceKm(parsedService);
    if (bikeInput.trim()) setBikeName(bikeInput.trim());
    setConfigOpen(false);
  }

  return () => clearInterval(timer);
  }, [gpsActive, simActive]);

  useEffect(() => {
    if (!simActive) return;
    const start = performance.now();
    const interval = setInterval(() => {
      const t = (performance.now() - start) / 1000;
      const next = Math.max(
        0,
        Math.min(175, 68 + Math.sin(t * 0.55) * 44 + Math.sin(t * 1.35) * 18)
      );
      setSpeedKmh(next);
      setMaxSpeedKmh((m) => Math.max(m, Math.round(next)));
      const deltaKm = next / 36000; // 100ms tick
      setOdoKm((o) => o + deltaKm);
      setTripAKm((a) => a + deltaKm);
      setTripBKm((b) => b + deltaKm);
    }, 100);
    const kmToService = Math.round(serviceKm - odoKm);
  const serviceAlert = kmToService <= 500;

  function saveBikeConfig(e: React.FormEvent) {
    e.preventDefault();
    const parsedOdo = parseFloat(odoInput);
    const parsedService = parseFloat(serviceInput);
    if (!Number.isNaN(parsedOdo) && parsedOdo >= 0) setOdoKm(parsedOdo);
    if (!Number.isNaN(parsedService) && parsedService >= 0) setServiceKm(parsedService);
    if (bikeInput.trim()) setBikeName(bikeInput.trim());
    setConfigOpen(false);
  }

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

  // Smooth 60fps SVG arc & needle math (240° sweep, 0..180 km/h)
  const radius = 112;
  const circumference = 2 * Math.PI * radius;
  const arcLength = circumference * (240 / 360);
  const progress = Math.min(1, Math.max(0, displaySpeed / 180));
  const dashOffset = arcLength * (1 - progress);
  const needleAngleDeg = -120 + progress * 240;
  const speedTicks = [0, 20, 40, 60, 80, 100, 120, 140, 160, 180];

  const kmToService = Math.round(serviceKm - odoKm);
  const serviceAlert = kmToService <= 500;

  function saveBikeConfig(e: React.FormEvent) {
    e.preventDefault();
    const parsedOdo = parseFloat(odoInput);
    const parsedService = parseFloat(serviceInput);
    if (!Number.isNaN(parsedOdo) && parsedOdo >= 0) setOdoKm(parsedOdo);
    if (!Number.isNaN(parsedService) && parsedService >= 0) setServiceKm(parsedService);
    if (bikeInput.trim()) setBikeName(bikeInput.trim());
    setConfigOpen(false);
  }

  return (
    <div
      ref={containerRef}
      style={{
        minHeight: "100vh",
        background: meta.bg,
        color: "#F9FAFB",
        padding: "1.25rem",
        fontFamily: "var(--sans, system-ui, -apple-system, sans-serif)",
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
              color: "#D1D5DB",
              textDecoration: "none",
              fontSize: "0.9rem",
              fontWeight: 600,
              border: "1px solid #374151",
              padding: "0.45rem 0.85rem",
              borderRadius: "10px",
              background: "#111827",
            }}
          >
            ← Volver
          </Link>
          <div>
            <div style={{ fontSize: "0.75rem", letterSpacing: "0.14em", color: meta.accent, fontWeight: 800 }}>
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
                padding: "0.5rem 0.9rem",
                borderRadius: "10px",
                border: style === key ? `2px solid ${CLUSTER_META[key].accent}` : "1px solid #27272A",
                background: style === key ? `${CLUSTER_META[key].accent}22` : "#111318",
                color: style === key ? "#FFFFFF" : "#9CA3AF",
                fontWeight: 700,
                fontSize: "0.85rem",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              {CLUSTER_META[key].label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setOdoInput(odoKm.toFixed(1));
              setServiceInput(String(serviceKm));
              setBikeInput(bikeName);
              setConfigOpen((v) => !v);
            }}
            style={{
              padding: "0.5rem 0.9rem",
              borderRadius: "10px",
              border: `1px solid ${meta.accent}66`,
              background: "#18181B",
              color: "#F9FAFB",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            ⚙ Configurar km / service
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            style={{
              padding: "0.5rem 0.9rem",
              borderRadius: "10px",
              border: "1px solid #27272A",
              background: "#18181B",
              color: "#F9FAFB",
              fontSize: "0.85rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            ⛶ Pantalla completa
          </button>
        </div>
      </div>

      {/* Main TFT Cluster */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          border: `1px solid ${meta.accent}44`,
          borderRadius: "24px",
          maxWidth: "920px",
          width: "100%",
          margin: "0 auto",
          padding: "1.5rem",
          background: `radial-gradient(circle at 50% 35%, ${meta.accent}14 0%, #0B0C10 65%)`,
          boxShadow: `0 20px 60px rgba(0,0,0,0.65), inset 0 0 40px ${meta.accent}0D`,
        }}
      >
        {/* Header strip inside TFT */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.8rem", color: "#9CA3AF" }}>
          <span style={{ fontWeight: 700, letterSpacing: "0.12em", color: "#D1D5DB" }}>
            {gpsActive ? "● GPS EN VIVO" : simActive ? "● SIMULADOR" : "○ EN ESPERA"}
          </span>
          <span
            style={{
              color: meta.accent,
              fontWeight: 800,
              letterSpacing: "0.12em",
              padding: "0.2rem 0.65rem",
              borderRadius: "6px",
              background: `${meta.accent}1A`,
              border: `1px solid ${meta.accent}44`,
            }}
          >
            {rideMode}
          </span>
        </div>

        {/* Smooth 60fps SVG Arc Gauge + Needle + Speed */}
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: "0.5rem 0" }}>
          <svg width="300" height="250" viewBox="0 0 280 240" style={{ overflow: "visible" }}>
            <defs>
              <linearGradient id="tftArcGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={meta.accent} />
                <stop offset="75%" stopColor={meta.secondary} />
                <stop offset="100%" stopColor="#EF4444" />
              </linearGradient>
              <filter id="tftGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            {/* Outer subtle bezel */}
            <circle
              cx="140"
              cy="140"
              r={126}
              fill="none"
              stroke="#1F2937"
              strokeWidth="2"
              strokeDasharray={`${circumference * (250 / 360)} ${circumference}`}
              transform="rotate(145 140 140)"
            />
            {/* Background Track */}
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke="#18181B"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={`${arcLength} ${circumference}`}
              transform="rotate(150 140 140)"
            />
            {/* Smooth 60fps Active Sweep */}
            <circle
              cx="140"
              cy="140"
              r={radius}
              fill="none"
              stroke="url(#tftArcGrad)"
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={`${arcLength} ${circumference}`}
              strokeDashoffset={dashOffset}
              transform="rotate(150 140 140)"
              filter="url(#tftGlow)"
            />
            {/* Inner ring */}
            <circle cx="140" cy="140" r={78} fill="none" stroke={`${meta.accent}55`} strokeWidth="2" />
            {/* Speed Ticks */}
            {speedTicks.map((val) => {
              const frac = val / 180;
              const angleRad = ((150 + frac * 240) * Math.PI) / 180;
              const tx = 140 + Math.cos(angleRad) * 93;
              const ty = 140 + Math.sin(angleRad) * 93;
              const kmToService = Math.round(serviceKm - odoKm);
  const serviceAlert = kmToService <= 500;

  function saveBikeConfig(e: React.FormEvent) {
    e.preventDefault();
    const parsedOdo = parseFloat(odoInput);
    const parsedService = parseFloat(serviceInput);
    if (!Number.isNaN(parsedOdo) && parsedOdo >= 0) setOdoKm(parsedOdo);
    if (!Number.isNaN(parsedService) && parsedService >= 0) setServiceKm(parsedService);
    if (bikeInput.trim()) setBikeName(bikeInput.trim());
    setConfigOpen(false);
  }

  return (
                <text
                  key={val}
                  x={tx}
                  y={ty}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fill={displaySpeed >= val ? "#FFFFFF" : "#6B7280"}
                  fontSize="10"
                  fontWeight="700"
                >
                  {val}
                </text>
              );
            })}
            {/* 60fps Smooth Needle */}
            <g transform={`rotate(${needleAngleDeg} 140 140)`}>
              <line x1="140" y1="62" x2="140" y2="28" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" filter="url(#tftGlow)" />
            </g>
          </svg>

          {/* Center Readout */}
          <div style={{ position: "absolute", top: "53%", left: "50%", transform: "translate(-50%, -45%)", textAlign: "center" }}>
            <div
              style={{
                fontSize: "4.5rem",
                fontWeight: 900,
                lineHeight: 0.95,
                letterSpacing: "-0.04em",
                fontVariantNumeric: "tabular-nums",
                color: "#FFFFFF",
              }}
            >
              {Math.round(displaySpeed)}
            </div>
            <div style={{ fontSize: "0.9rem", letterSpacing: "0.22em", color: meta.accent, fontWeight: 800, marginTop: "0.25rem" }}>
              KM/H
            </div>
          </div>

          {/* Gear Pill */}
          <div
            style={{
              marginTop: "-0.75rem",
              display: "inline-flex",
              alignItems: "center",
              gap: "0.6rem",
              border: `1.5px solid ${meta.accent}88`,
              borderRadius: "12px",
              padding: "0.35rem 1rem",
              background: "#111318",
            }}
          >
            <span style={{ fontSize: "0.75rem", color: "#9CA3AF", letterSpacing: "0.1em", fontWeight: 700 }}>MARCHA</span>
            <span style={{ fontSize: "1.6rem", fontWeight: 900, color: estimatedGear === "N" ? "#22C55E" : "#FFFFFF" }}>
              {estimatedGear}
            </span>
          </div>
        </div>

        {/* Bottom ODO & Trip Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "0.75rem",
            borderTop: "1px solid #1F2937",
            paddingTop: "1rem",
          }}
        >
          <div style={{ background: "#111318", padding: "0.85rem 1rem", borderRadius: "12px", border: "1px solid #1F2937" }}>
            <div style={{ fontSize: "0.75rem", color: "#9CA3AF", letterSpacing: "0.08em", fontWeight: 600 }}>ODÓMETRO (ODO)</div>
            <div style={{ fontSize: "1.45rem", fontWeight: 800, fontVariantNumeric: "tabular-nums", marginTop: "0.15rem" }}>
              {odoKm.toFixed(1)} <span style={{ fontSize: "0.85rem", color: meta.accent }}>km</span>
            </div>
          </div>

          <div style={{ background: "#111318", padding: "0.85rem 1rem", borderRadius: "12px", border: "1px solid #1F2937" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#9CA3AF", fontWeight: 600 }}>
              <span>TRIP 1</span>
              <button
                type="button"
                onClick={() => setTripAKm(0)}
                style={{ background: "none", border: "none", color: meta.accent, cursor: "pointer", fontSize: "0.75rem", fontWeight: 700, padding: 0 }}
              >
                Reset
              </button>
            </div>
            <div style={{ fontSize: "1.45rem", fontWeight: 800, fontVariantNumeric: "tabular-nums", marginTop: "0.15rem" }}>
              {tripAKm.toFixed(2)} <span style={{ fontSize: "0.85rem", color: meta.accent }}>km</span>
            </div>
          </div>

          <div style={{ background: "#111318", padding: "0.85rem 1rem", borderRadius: "12px", border: "1px solid #1F2937" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.75rem", color: "#9CA3AF", fontWeight: 600 }}>
              <span>TRIP 2</span>
              <button
                type="button"
                onClick={() => setTripBKm(0)}
                style={{ background: "none", border: "none", color: meta.accent, cursor: "pointer", fontSize: "0.75rem", fontWeight: 700, padding: 0 }}
              >
                Reset
              </button>
            </div>
            <div style={{ fontSize: "1.45rem", fontWeight: 800, fontVariantNumeric: "tabular-nums", marginTop: "0.15rem" }}>
              {tripBKm.toFixed(2)} <span style={{ fontSize: "0.85rem", color: meta.accent }}>km</span>
            </div>
          </div>

          <div style={{ background: "#111318", padding: "0.85rem 1rem", borderRadius: "12px", border: `1px solid ${serviceAlert ? "#EF4444" : "#1F2937"}` }}>
            <div style={{ fontSize: "0.75rem", color: serviceAlert ? "#F87171" : "#9CA3AF", letterSpacing: "0.08em", fontWeight: 600 }}>
              {bikeName.toUpperCase()} · SERVICE
            </div>
            <div style={{ fontSize: "1.2rem", fontWeight: 800, fontVariantNumeric: "tabular-nums", marginTop: "0.2rem", color: serviceAlert ? "#FCA5A5" : "#F9FAFB" }}>
              {kmToService > 0 ? `Faltan ${kmToService} km` : `Service vencido (${Math.abs(kmToService)} km)`}
            </div>
          </div>

          <div style={{ background: "#111318", padding: "0.85rem 1rem", borderRadius: "12px", border: "1px solid #1F2937" }}>
            <div style={{ fontSize: "0.75rem", color: "#9CA3AF", letterSpacing: "0.08em", fontWeight: 600 }}>MÁX / PROM / TIEMPO</div>
            <div style={{ fontSize: "1.2rem", fontWeight: 800, fontVariantNumeric: "tabular-nums", marginTop: "0.2rem" }}>
              {maxSpeedKmh} / {avgSpeed} <span style={{ fontSize: "0.85rem", color: "#9CA3AF" }}>· {mins}:{secs}</span>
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
              padding: "0.8rem 1.5rem",
              borderRadius: "12px",
              border: "none",
              background: meta.accent,
              color: "#000000",
              fontWeight: 800,
              fontSize: "0.95rem",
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
              padding: "0.8rem 1.5rem",
              borderRadius: "12px",
              border: "none",
              background: "#EF4444",
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: "0.95rem",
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
            padding: "0.8rem 1.3rem",
            borderRadius: "12px",
            border: "1px solid #374151",
            background: simActive ? "#22C55E22" : "#111318",
            color: simActive ? "#22C55E" : "#E5E7EB",
            fontWeight: 700,
            fontSize: "0.95rem",
            cursor: "pointer",
          }}
        >
          {simActive ? "Simulador activo (Detener)" : "Probar modo simulador"}
        </button>

        <div style={{ display: "flex", gap: "0.4rem" }}>
          {(["STREET", "SPORT", "OFFROAD", "RALLY"] as RideMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setRideMode(m)}
              style={{
                padding: "0.55rem 0.85rem",
                borderRadius: "10px",
                border: rideMode === m ? `1.5px solid ${meta.accent}` : "1px solid #27272A",
                background: rideMode === m ? `${meta.accent}22` : "#111318",
                color: rideMode === m ? "#FFFFFF" : "#9CA3AF",
                fontSize: "0.8rem",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
      {gpsError && <p style={{ textAlign: "center", color: "#F87171", fontSize: "0.9rem" }}>{gpsError}</p>}

      {/* Bike & Mileage Config Panel */}
      {configOpen && (
        <form
          onSubmit={saveBikeConfig}
          style={{
            maxWidth: "920px",
            width: "100%",
            margin: "0 auto",
            background: "#111318",
            border: `1px solid ${meta.accent}66`,
            borderRadius: "16px",
            padding: "1.25rem",
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: "1rem",
            alignItems: "end",
          }}
        >
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", color: "#9CA3AF", marginBottom: "0.35rem" }}>Moto / Modelo</label>
            <input
              type="text"
              value={bikeInput}
              onChange={(e) => setBikeInput(e.target.value)}
              placeholder="Ej: KTM 890 Adventure"
              style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1px solid #374151", background: "#09090B", color: "#FFFFFF" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", color: "#9CA3AF", marginBottom: "0.35rem" }}>Odómetro actual (km)</label>
            <input
              type="number"
              step="0.1"
              min="0"
              value={odoInput}
              onChange={(e) => setOdoInput(e.target.value)}
              style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1px solid #374151", background: "#09090B", color: "#FFFFFF" }}
            />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "0.8rem", color: "#9CA3AF", marginBottom: "0.35rem" }}>Próximo service (km)</label>
            <input
              type="number"
              step="100"
              min="0"
              value={serviceInput}
              onChange={(e) => setServiceInput(e.target.value)}
              style={{ width: "100%", padding: "0.6rem 0.75rem", borderRadius: "8px", border: "1px solid #374151", background: "#09090B", color: "#FFFFFF" }}
            />
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            <button
              type="submit"
              style={{ flex: 1, padding: "0.65rem 1rem", borderRadius: "8px", border: "none", background: meta.accent, color: "#000000", fontWeight: 800, cursor: "pointer" }}
            >
              Guardar
            </button>
            <button
              type="button"
              onClick={() => setConfigOpen(false)}
              style={{ padding: "0.65rem 1rem", borderRadius: "8px", border: "1px solid #374151", background: "transparent", color: "#D1D5DB", cursor: "pointer" }}
            >
              Cerrar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
