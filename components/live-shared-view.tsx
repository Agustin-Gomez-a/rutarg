"use client";

import { useEffect, useState } from "react";
import type { LiveSessionView } from "@/lib/live-types";
import { Icon } from "@/components/icons";

function since(value: string | null) {
  if (!value) return "Esperando el primer punto de ubicación";
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  return minutes < 1 ? "Actualizada recién" : `Actualizada hace ${minutes} min`;
}

function tracePoints(session: LiveSessionView) {
  const points = session.points ?? [];
  if (points.length === 0) return "";
  const latitudes = points.map((point) => point.latitude);
  const longitudes = points.map((point) => point.longitude);
  const minLat = Math.min(...latitudes), maxLat = Math.max(...latitudes);
  const minLon = Math.min(...longitudes), maxLon = Math.max(...longitudes);
  return points.map((point) => {
    const x = 26 + ((point.longitude - minLon) / (maxLon - minLon || 1)) * 348;
    const y = 164 - ((point.latitude - minLat) / (maxLat - minLat || 1)) * 128;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
}

export function LiveSharedView({ initialSession, token }: { initialSession: LiveSessionView; token: string }) {
  const [session, setSession] = useState(initialSession);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!session.active) return;
    let cancelled = false;
    async function refresh() {
      try {
        const response = await fetch(`/api/live-share/${token}`, { cache: "no-store" });
        if (!response.ok) throw new Error("No se pudo actualizar.");
        const data = await response.json();
        if (!cancelled) { setSession(data.session as LiveSessionView); setError(""); }
      } catch { if (!cancelled) setError("Esperando conexión para actualizar la ubicación."); }
    }
    const timer = window.setInterval(refresh, 15000);
    return () => { cancelled = true; window.clearInterval(timer); };
  }, [token, session.active]);

  const line = tracePoints(session);
  const hasLocation = session.active && session.latitude !== null && session.longitude !== null;
  const mapUrl = hasLocation ? `https://www.openstreetmap.org/?mlat=${session.latitude}&mlon=${session.longitude}#map=15/${session.latitude}/${session.longitude}` : null;

  return <main className="shared-live-page">
    <section className="shared-live-content"><span className="eyebrow shared-live-kicker">ENLACE PRIVADO DE RODADA</span><span className={`live-status ${session.active ? "is-active" : ""}`}><span className="status-dot" />{session.active ? "Ubicación compartida" : "Rodada finalizada"}</span><h1>{session.title}</h1><p className="shared-rider">{session.active ? `${session.riderName} está compartiendo su ubicación.` : `${session.riderName} finalizó esta rodada.`}</p>
      {session.active ? <>
        <div className="live-trace-card"><div className="live-trace-top"><span className="eyebrow"><Icon name="route" size={15} /> TRAZO DE LA RODADA</span><span className="live-updated">{since(session.lastLocationAt)}</span></div><svg className="live-trace-svg" viewBox="0 0 400 190" role="img" aria-label="Trazo estimado de las últimas ubicaciones recibidas"><path className="trace-grid" d="M0 47H400M0 95H400M0 143H400M100 0V190M200 0V190M300 0V190" />{line && <><polyline points={line} className="trace-line" />{(session.points ?? []).length > 0 && <circle cx={line.split(" ").at(-1)?.split(",")[0]} cy={line.split(" ").at(-1)?.split(",")[1]} r="6" className="trace-current" />}</>}</svg><div className="live-trace-foot"><span><span className="status-dot active" /> Actualiza cada 15 segundos</span><span>{(session.points ?? []).length} puntos recibidos</span></div></div>
        <div className="shared-location-card"><div><span className="eyebrow"><Icon name="pin" size={15} /> ÚLTIMA POSICIÓN</span><strong>{hasLocation ? `${session.latitude!.toFixed(5)}, ${session.longitude!.toFixed(5)}` : "Esperando ubicación GPS"}</strong><small>{session.lastLocationAt ? `Hora local: ${new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Buenos_Aires" }).format(new Date(session.lastLocationAt))} h${session.accuracyM ? ` · precisión aproximada ${session.accuracyM} m` : ""}` : "La persona todavía no compartió una posición."}</small></div>{mapUrl && <a className="button button-outline" href={mapUrl} target="_blank" rel="noreferrer">Abrir mapa <Icon name="arrowUp" size={15} /></a>}</div>
        <p className="shared-privacy"><Icon name="shield" size={17} /> Solo ves la ubicación mientras la rodada está activa. La persona puede detenerla en cualquier momento.</p>
      </> : <div className="live-ended-card"><span className="ended-icon"><Icon name="check" size={22} /></span><h2>La ubicación ya no está disponible.</h2><p>El enlace sigue abierto, pero no muestra coordenadas después de finalizar la rodada.</p></div>}
      {error && <p className="form-error" role="status">{error}</p>}
    </section>
    <footer className="shared-live-footer"><span>ViajAR · Libertad con red</span><a href="/">Conocé la comunidad <Icon name="arrow" size={14} /></a></footer>
  </main>;
}
