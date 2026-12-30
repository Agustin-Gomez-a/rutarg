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
  const [isFullscreen, setIsFullscreen] = useState(false);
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
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  // Lock body scroll when fullscreen overlay is active (iOS fallback)
  useEffect(() => {
    if (!isFullscreen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isFullscreen]);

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
    return () => cancelAnimationFrame(rafId);
  }, []);

  useEffect(() => {
    if (!gpsActive && !simActive) return;
    const timer = setInterval(() => setElapsedSec((s) => s + 1), 1000);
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
    const el = containerRef.current;
    if (!isFullscreen) {
      setConfigOpen(false);
      if (el && el.requestFullscreen) {
        el.requestFullscreen().catch(() => {
          // iOS Safari fallback: fixed overlay fullscreen
          setIsFullscreen(true);
        });
      } else {
        setIsFullscreen(true);
      }
    } else {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => setIsFullscreen(false));
      } else {
        setIsFullscreen(false);
      }
    }
  }

  const meta = CLUSTER_META[style];
  const avgSpeed = elapsedSec > 0 ? Math.round((tripAKm / elapsedSec) * 3600) : 0;
  const mins = String(Math.floor(elapsedSec / 60)).padStart(2, "0");
  const secs = String(elapsedSec % 60).padStart(2, "0");
  const estimatedGear =
    speedKmh === 0
      ? "N"
      : speedKmh < 25
      ? "1"
      : speedKmh < 48
      ? "2"
      : speedKmh < 75
      ? "3"
      : speedKmh < 105
      ? "4"
      : speedKmh < 135
      ? "5"
      : "6";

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
      className={`odo-shell ${isFullscreen ? "is-fullscreen" : ""}`}
      style={{
        ["--odo-accent" as string]: meta.accent,
        ["--odo-secondary" as string]: meta.secondary,
        background: meta.bg,
      }}
    >
      {/* Top Bar */}
      <div className="odo-topbar">
        <div className="odo-topbar-left">
          {!isFullscreen && (
            <Link href="/mi-garage" className="odo-btn-ghost">
              ← Volver
            </Link>
          )}
          <div className="odo-brand-info">
            <div className="odo-brand-kicker" style={{ color: meta.accent }}>
              ViajAR · {meta.brand}
            </div>
            <div className="odo-brand-desc">{meta.desc}</div>
          </div>
        </div>

        <div className="odo-topbar-actions">
          {!isFullscreen && (
            <>
              <div className="odo-style-strip" role="tablist" aria-label="Estilo de tablero">
                {(Object.keys(CLUSTER_META) as ClusterStyle[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={style === key}
                    className={`odo-style-btn ${style === key ? "is-active" : ""}`}
                    style={
                      style === key
                        ? { borderColor: CLUSTER_META[key].accent, background: `${CLUSTER_META[key].accent}22`, color: "#FFFFFF" }
                        : undefined
                    }
                    onClick={() => setStyle(key)}
                  >
                    {CLUSTER_META[key].label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="odo-btn-ghost"
                style={{ borderColor: `${meta.accent}66` }}
                onClick={() => {
                  setOdoInput(odoKm.toFixed(1));
                  setServiceInput(String(serviceKm));
                  setBikeInput(bikeName);
                  setConfigOpen((v) => !v);
                }}
              >
                ⚙ Configurar km
              </button>
            </>
          )}
          <button
            type="button"
            className="odo-btn-ghost odo-fs-btn"
            onClick={toggleFullscreen}
          >
            {isFullscreen ? "✕ Salir pantalla completa" : "⛶ Pantalla completa"}
          </button>
        </div>
      </div>

      {/* Main TFT Cluster */}
      <div
        className="odo-cluster"
        style={{
          borderColor: `${meta.accent}44`,
          background: `radial-gradient(circle at 50% 35%, ${meta.accent}18 0%, #0B0C10 68%)`,
          boxShadow: `0 20px 60px rgba(0,0,0,0.65), inset 0 0 40px ${meta.accent}0D`,
        }}
      >
        {/* Header strip inside TFT */}
        <div className="odo-cluster-head">
          <span className="odo-signal-state">
            {gpsActive ? "● GPS EN VIVO" : simActive ? "● SIMULADOR" : "○ EN ESPERA"}
          </span>
          <span
            className="odo-mode-pill"
            style={{
              color: meta.accent,
              background: `${meta.accent}1A`,
              borderColor: `${meta.accent}44`,
            }}
          >
            {rideMode}
          </span>
        </div>

        {/* Center layout (column on portrait, side-by-side on landscape mobile) */}
        <div className="odo-cluster-main">
          {/* Smooth 60fps SVG Arc Gauge + Needle + Speed */}
          <div className="odo-gauge-wrap">
            <svg viewBox="0 0 280 245" className="odo-gauge-svg">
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
              <circle cx="140" cy="140" r={78} fill="none" stroke={`${meta.accent}55`} strokeWidth="2" />
              {speedTicks.map((val) => {
                const frac = val / 180;
                const angleRad = ((150 + frac * 240) * Math.PI) / 180;
                const tx = 140 + Math.cos(angleRad) * 93;
                const ty = 140 + Math.sin(angleRad) * 93;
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
              <g transform={`rotate(${needleAngleDeg} 140 140)`}>
                <line
                  x1="140"
                  y1="62"
                  x2="140"
                  y2="28"
                  stroke="#FFFFFF"
                  strokeWidth="3"
                  strokeLinecap="round"
                  filter="url(#tftGlow)"
                />
              </g>
            </svg>

            <div className="odo-speed-center">
              <div className="odo-speed-value">{Math.round(displaySpeed)}</div>
              <div className="odo-speed-unit" style={{ color: meta.accent }}>
                KM/H
              </div>
            </div>

            <div
              className="odo-gear-pill"
              style={{ borderColor: `${meta.accent}88` }}
            >
              <span className="odo-gear-label">MARCHA</span>
              <span
                className="odo-gear-value"
                style={{ color: estimatedGear === "N" ? "#22C55E" : "#FFFFFF" }}
              >
                {estimatedGear}
              </span>
            </div>
          </div>

          {/* Bottom / Side ODO & Trip Grid */}
          <div className="odo-metrics-grid">
            <div className="odo-metric-card">
              <div className="odo-metric-label">ODÓMETRO (ODO)</div>
              <div className="odo-metric-val">
                {odoKm.toFixed(1)} <span style={{ color: meta.accent }}>km</span>
              </div>
            </div>

            <div className="odo-metric-card">
              <div className="odo-metric-head">
                <span className="odo-metric-label">TRIP 1</span>
                <button
                  type="button"
                  onClick={() => setTripAKm(0)}
                  className="odo-reset-btn"
                  style={{ color: meta.accent }}
                >
                  Reset
                </button>
              </div>
              <div className="odo-metric-val">
                {tripAKm.toFixed(2)} <span style={{ color: meta.accent }}>km</span>
              </div>
            </div>

            <div className="odo-metric-card">
              <div className="odo-metric-head">
                <span className="odo-metric-label">TRIP 2</span>
                <button
                  type="button"
                  onClick={() => setTripBKm(0)}
                  className="odo-reset-btn"
                  style={{ color: meta.accent }}
                >
                  Reset
                </button>
              </div>
              <div className="odo-metric-val">
                {tripBKm.toFixed(2)} <span style={{ color: meta.accent }}>km</span>
              </div>
            </div>

            <div
              className={`odo-metric-card ${serviceAlert ? "is-alert" : ""}`}
            >
              <div className="odo-metric-label">
                {bikeName.toUpperCase()} · SERVICE
              </div>
              <div className="odo-metric-val odo-metric-sm">
                {kmToService > 0
                  ? `Faltan ${kmToService} km`
                  : `Vencido (${Math.abs(kmToService)} km)`}
              </div>
            </div>

            <div className="odo-metric-card odo-metric-wide">
              <div className="odo-metric-label">MÁX / PROM / TIEMPO</div>
              <div className="odo-metric-val odo-metric-sm">
                {maxSpeedKmh} / {avgSpeed}{" "}
                <span className="odo-muted">· {mins}:{secs}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls Footer */}
      <div className="odo-controls">
        <div className="odo-controls-primary">
          {!gpsActive ? (
            <button
              type="button"
              onClick={startGps}
              className="odo-cta-btn"
              style={{ background: meta.accent, color: "#000000" }}
            >
              ▶ Iniciar GPS
            </button>
          ) : (
            <button
              type="button"
              onClick={stopTracking}
              className="odo-cta-btn"
              style={{ background: "#EF4444", color: "#FFFFFF" }}
            >
              ■ Detener GPS
            </button>
          )}

          <button
            type="button"
            className={`odo-sim-btn ${simActive ? "is-active" : ""}`}
            onClick={() => {
              if (simActive) stopTracking();
              else {
                stopTracking();
                setSimActive(true);
              }
            }}
          >
            {simActive ? "Detener simulador" : "Simulador"}
          </button>
        </div>

        <div className="odo-modes">
          {(["STREET", "SPORT", "OFFROAD", "RALLY"] as RideMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setRideMode(m)}
              className="odo-mode-btn"
              style={
                rideMode === m
                  ? { borderColor: meta.accent, background: `${meta.accent}22`, color: "#FFFFFF" }
                  : undefined
              }
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {gpsError && <p className="odo-error">{gpsError}</p>}

      {/* Bike & Mileage Config Panel */}
      {configOpen && !isFullscreen && (
        <form onSubmit={saveBikeConfig} className="odo-config-form" style={{ borderColor: `${meta.accent}66` }}>
          <div>
            <label htmlFor="odo-bike">Moto / Modelo</label>
            <input
              id="odo-bike"
              type="text"
              value={bikeInput}
              onChange={(e) => setBikeInput(e.target.value)}
              placeholder="Ej: KTM 890 Adventure"
            />
          </div>
          <div>
            <label htmlFor="odo-km">Odómetro actual (km)</label>
            <input
              id="odo-km"
              type="number"
              step="0.1"
              min="0"
              value={odoInput}
              onChange={(e) => setOdoInput(e.target.value)}
            />
          </div>
          <div>
            <label htmlFor="odo-srv">Próximo service (km)</label>
            <input
              id="odo-srv"
              type="number"
              step="100"
              min="0"
              value={serviceInput}
              onChange={(e) => setServiceInput(e.target.value)}
            />
          </div>
          <div className="odo-config-btns">
            <button
              type="submit"
              style={{ background: meta.accent, color: "#000000", fontWeight: 800, border: "none" }}
            >
              Guardar
            </button>
            <button type="button" onClick={() => setConfigOpen(false)}>
              Cerrar
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
