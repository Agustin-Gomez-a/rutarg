"use client";

import { useEffect, useRef, useState } from "react";
import type { LiveSessionView } from "@/lib/live-types";
import { Icon } from "@/components/icons";

function friendlyLocationError(code: number) {
  if (code === 1) return "Necesitamos permiso de ubicación para compartir el recorrido. Podés habilitarlo desde el navegador e intentar otra vez.";
  if (code === 2) return "No pudimos encontrar la ubicación. Buscá mejor señal y volvé a intentar.";
  if (code === 3) return "La ubicación tardó demasiado. Revisá el GPS y volvé a intentar.";
  return "Este navegador no tiene geolocalización disponible.";
}

function formatTime(value: string | null) {
  if (!value) return "Esperando primera ubicación";
  return new Intl.DateTimeFormat("es-AR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Argentina/Buenos_Aires" }).format(new Date(value)) + " h";
}

export function LiveRideControl({ initialSession }: { initialSession: LiveSessionView | null }) {
  const [session, setSession] = useState(initialSession);
  const [tracking, setTracking] = useState(false);
  const [busy, setBusy] = useState(false);
  const [title, setTitle] = useState(initialSession?.title ?? "");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const watchId = useRef<number | null>(null);
  const lastSentAt = useRef(0);
  const activeSessionRef = useRef<LiveSessionView | null>(initialSession);
  const trackingRef = useRef(false);

  useEffect(() => { activeSessionRef.current = session; }, [session]);
  useEffect(() => { trackingRef.current = tracking; }, [tracking]);
  useEffect(() => () => {
    if (watchId.current !== null && typeof navigator !== "undefined" && navigator.geolocation) navigator.geolocation.clearWatch(watchId.current);
    const current = activeSessionRef.current;
    if (trackingRef.current && current) void fetch(`/api/live/${current.id}/stop`, { method: "POST", keepalive: true });
  }, []);

  function clearBrowserWatch() {
    if (watchId.current !== null && navigator.geolocation) navigator.geolocation.clearWatch(watchId.current);
    watchId.current = null;
    trackingRef.current = false;
    setTracking(false);
  }

  function beginLocationWatch(target: LiveSessionView) {
    if (!navigator.geolocation) {
      setError(friendlyLocationError(0));
      void fetch(`/api/live/${target.id}/stop`, { method: "POST" });
      setSession(null);
      return;
    }
    setError("");
    setNotice("");
    setTracking(true);
    trackingRef.current = true;
    lastSentAt.current = 0;
    watchId.current = navigator.geolocation.watchPosition(async (position) => {
      const now = Date.now();
      const accuracyM = Number.isFinite(position.coords.accuracy) ? Math.round(position.coords.accuracy) : null;
      const lastLocationAt = new Date(position.timestamp || now).toISOString();
      setSession((current) => current ? { ...current, latitude: position.coords.latitude, longitude: position.coords.longitude, accuracyM, lastLocationAt } : current);
      if (now - lastSentAt.current < 15000) return;
      lastSentAt.current = now;
      try {
        const response = await fetch(`/api/live/${target.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ latitude: position.coords.latitude, longitude: position.coords.longitude, accuracyM }) });
        if (!response.ok) throw new Error("No se pudo sincronizar la ubicación.");
        setNotice("Ubicación actualizada para quienes tienen el enlace.");
      } catch {
        setNotice("El GPS sigue activo, pero no pudimos sincronizar el último punto.");
      }
    }, (geoError) => {
      clearBrowserWatch();
      setError(friendlyLocationError(geoError.code));
      const current = activeSessionRef.current;
      if (current) void fetch(`/api/live/${current.id}/stop`, { method: "POST" }).finally(() => setSession(null));
    }, { enableHighAccuracy: false, maximumAge: 10000, timeout: 20000 });
  }

  async function startOrResume() {
    setBusy(true);
    setError("");
    try {
      let target = session;
      if (!target || !target.active) {
        const response = await fetch("/api/live", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ title }) });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error ?? "No pudimos iniciar la rodada.");
        target = data.session as LiveSessionView;
        setSession(target);
        activeSessionRef.current = target;
      }
      beginLocationWatch(target);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No pudimos iniciar la rodada.");
    } finally {
      setBusy(false);
    }
  }

  async function stop() {
    if (!session) return;
    setBusy(true);
    setError("");
    clearBrowserWatch();
    try {
      const response = await fetch(`/api/live/${session.id}/stop`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "No pudimos finalizar la rodada.");
      const ended = { ...session, active: false, endedAt: new Date().toISOString(), latitude: null, longitude: null, accuracyM: null, lastLocationAt: null, points: [] };
      setSession(ended);
      activeSessionRef.current = ended;
      setNotice("Rodada finalizada. El enlace ya no muestra tu ubicación.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "No pudimos finalizar la rodada.");
    } finally {
      setBusy(false);
    }
  }

  async function share() {
    if (!session) return;
    const url = `${window.location.origin}/rodando/${session.shareToken}`;
    setNotice("");
    try {
      if (navigator.share) await navigator.share({ title: "Mi ubicación en RUTARG", text: "Podés seguir mi rodada mientras esté activa.", url });
      else { await navigator.clipboard.writeText(url); setNotice("Enlace copiado. Compartilo solo con personas de confianza."); }
    } catch (caught) {
      if (!(caught instanceof Error) || caught.name !== "AbortError") setError("No pudimos compartir el enlace. Probá copiándolo desde el botón otra vez.");
    }
  }

  return <section className="live-control-card">
    <div className="live-control-heading"><span className="live-shield"><Icon name="shield" size={20} /></span><span className="eyebrow">MODO SOLO · UBICACIÓN EN VIVO</span><span className={`live-status ${tracking ? "is-active" : session?.active ? "is-paused" : ""}`}><span className="status-dot" />{tracking ? "GPS activo" : session?.active ? "Listo para retomar" : "Apagado"}</span></div>
    <h2>{tracking ? "Tu gente sabe por dónde vas." : session?.active ? "Tu rodada sigue abierta." : "Compartí el camino."}</h2>
    <p className="live-control-intro">Activá el GPS cuando arranques. El enlace muestra tu última ubicación actualizada y deja de compartirla cuando finalizás.</p>
    {!session?.active && <div className="field live-title-field"><label htmlFor="liveTitle">Nombre de la rodada <span>(opcional)</span></label><input id="liveTitle" value={title} onChange={(event) => setTitle(event.target.value)} maxLength={80} placeholder="Una vuelta por las sierras" disabled={tracking} /></div>}
    {session?.active && <div className="live-share-box"><div><span className="eyebrow">{session.title}</span><strong>{session.latitude != null ? `${session.latitude.toFixed(5)}, ${session.longitude?.toFixed(5)}` : "Esperando señal GPS"}</strong><small>{session.lastLocationAt ? `Última actualización: ${formatTime(session.lastLocationAt)}` : "Todavía no recibimos una posición."}</small></div><a href={`/rodando/${session.shareToken}`} className="text-link" aria-label="Abrir la vista compartida"><Icon name="arrowUp" size={18} /></a></div>}
    <div className="live-control-actions">{!tracking && <button className="button button-red" type="button" onClick={startOrResume} disabled={busy}>{busy ? "Activando…" : session?.active ? "Retomar ubicación" : "Activar ubicación"}<Icon name="arrow" size={17} /></button>}{(tracking || session?.active) && <button className="button button-dark" type="button" onClick={stop} disabled={busy}>{busy ? "Finalizando…" : "Finalizar rodada"}<Icon name="close" size={17} /></button>}{session?.active && <button className="button button-outline" type="button" onClick={share}>Compartir enlace <Icon name="arrowUp" size={16} /></button>}</div>
    <p className="live-privacy-note"><Icon name="people" size={16} /> {session?.active ? "Cualquier persona con el enlace puede ver la última ubicación mientras la rodada esté activa. Si perdés conexión, el enlace se cierra automáticamente después de 30 minutos sin actualizaciones." : "Solo quien reciba el enlace puede ver la última ubicación. La ubicación se pide al activar el GPS y podés cortar el acceso desde acá."}</p>
    {error && <p className="form-error" role="alert">{error}</p>}{notice && <p className="form-success" role="status">{notice}</p>}
  </section>;
}
