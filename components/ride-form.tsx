"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { buildGoogleMapsDirectionsUrl, type Ruta } from "@/data/rutas";

const provinces = [
  "Buenos Aires", "Catamarca", "Chaco", "Chubut", "Ciudad Autónoma de Buenos Aires",
  "Córdoba", "Corrientes", "Entre Ríos", "Formosa", "Jujuy", "La Pampa", "La Rioja",
  "Mendoza", "Misiones", "Neuquén", "Río Negro", "Salta", "San Juan", "San Luis",
  "Santa Cruz", "Santa Fe", "Santiago del Estero", "Tierra del Fuego", "Tucumán",
];

export function RideForm({ initialRuta }: { initialRuta?: Ruta }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [ruta, setRuta] = useState<Ruta | undefined>(initialRuta);
  const [formKey, setFormKey] = useState(initialRuta?.slug ?? "empty");

  function clearPrefill() {
    setRuta(undefined);
    setFormKey(`cleared-${Date.now()}`);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setBusy(true);
    const form = new FormData(event.currentTarget);
    const date = new Date(`${form.get("date")}T${form.get("time")}:00`);
    const capacityValue = String(form.get("capacity") ?? "");
    const payload = {
      title: String(form.get("title") ?? ""),
      province: String(form.get("province") ?? ""),
      date: Number.isNaN(date.getTime()) ? "" : date.toISOString(),
      distanceKm: Number(form.get("distanceKm")),
      meetingPoint: String(form.get("meetingPoint") ?? ""),
      difficulty: String(form.get("difficulty") ?? ""),
      capacity: capacityValue ? Number(capacityValue) : undefined,
      description: String(form.get("description") ?? ""),
    };
    try {
      const response = await fetch("/api/rides", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (response.status === 401) {
        const nextUrl = ruta
          ? `/salidas/nueva?ruta=${encodeURIComponent(ruta.slug)}`
          : "/salidas/nueva";
        window.location.href = `/ingresar?next=${encodeURIComponent(nextUrl)}`;
        return;
      }
      if (!response.ok) throw new Error(data.error ?? "No pudimos publicar la salida.");
      router.push(`/salidas/${data.ride.id}`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ocurrió un error. Intentá otra vez.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="ride-form" key={formKey} onSubmit={submit}>
      {ruta && (
        <div className="prefill-banner" role="status">
          <span className="prefill-banner-icon">
            <Icon name="compass" size={16} />
          </span>
          <div className="prefill-banner-text">
            <strong>Datos precargados desde la hoja de ruta:</strong>{" "}
            <span>{ruta.titulo}</span>
            <div className="prefill-banner-actions">
              <a
                href={buildGoogleMapsDirectionsUrl(ruta)}
                target="_blank"
                rel="noopener noreferrer"
                className="ruta-maps-link"
              >
                <Icon name="pin" size={13} /> Ver en Google Maps
              </a>
              <button type="button" className="prefill-clear-btn" onClick={clearPrefill}>
                Limpiar
              </button>
            </div>
          </div>
        </div>
      )}
      <div className="ride-form-grid">
        <div className="field full">
          <label htmlFor="title">Nombre de la salida</label>
          <input
            id="title"
            name="title"
            required
            minLength={5}
            maxLength={100}
            defaultValue={ruta ? `Salida a ${ruta.titulo}` : ""}
            placeholder="Por ejemplo, amanecer en la montaña"
          />
        </div>
        <div className="field">
          <label htmlFor="province">Provincia</label>
          <input
            id="province"
            name="province"
            list="argentina-provinces"
            required
            minLength={2}
            maxLength={60}
            defaultValue={ruta?.provincia ?? ""}
            placeholder="Elegí una provincia"
          />
          <datalist id="argentina-provinces">
            {provinces.map((province) => (
              <option value={province} key={province} />
            ))}
          </datalist>
        </div>
        <div className="field">
          <label htmlFor="meetingPoint">Punto de encuentro</label>
          <input
            id="meetingPoint"
            name="meetingPoint"
            required
            minLength={4}
            maxLength={140}
            defaultValue={ruta?.punto_encuentro_sugerido ?? ""}
            placeholder="Lugar y localidad"
          />
        </div>
        <div className="field">
          <label htmlFor="date">Fecha</label>
          <input id="date" name="date" type="date" required />
        </div>
        <div className="field">
          <label htmlFor="time">Hora de encuentro</label>
          <input id="time" name="time" type="time" required />
        </div>
        <div className="field">
          <label htmlFor="distanceKm">Distancia estimada (km)</label>
          <input
            id="distanceKm"
            name="distanceKm"
            type="number"
            required
            min={1}
            max={3000}
            step={1}
            defaultValue={ruta?.km ?? ""}
            placeholder="120"
          />
        </div>
        <div className="field">
          <label htmlFor="difficulty">Dificultad</label>
          <select
            id="difficulty"
            name="difficulty"
            defaultValue={ruta?.dificultad ?? "Intermedia"}
            required
          >
            <option>Fácil</option>
            <option>Intermedia</option>
            <option>Exigente</option>
            <option>Avanzada</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="capacity">
            Cupo <span>(opcional)</span>
          </label>
          <input
            id="capacity"
            name="capacity"
            type="number"
            min={2}
            max={300}
            step={1}
            placeholder="Sin límite"
          />
        </div>
        <div className="field full">
          <label htmlFor="description">Contale al grupo cómo va a ser</label>
          <textarea
            id="description"
            name="description"
            required
            minLength={5}
            maxLength={1200}
            rows={5}
            defaultValue={
              ruta
                ? `${ruta.descripcion_editorial}${ruta.nota_piso ? `\n\nNota del camino: ${ruta.nota_piso}` : ""}\n\nEstaciones clave: ${ruta.estaciones_clave.join(" · ")}.`
                : ""
            }
            placeholder="Ritmo, tipo de camino, paradas y cualquier detalle para llegar preparados."
          />
        </div>
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="ride-form-footer">
        <p>
          ¿Buscás inspiración?{" "}
          <Link href="/rutas" className="ruta-maps-link">
            Explorar hoja de ruta
          </Link>
        </p>
        <button className="button button-red button-shimmer" type="submit" disabled={busy}>
          {busy ? "Publicando…" : "Publicar salida"}
          <Icon name="arrow" size={17} />
        </button>
      </div>
    </form>
  );
}
