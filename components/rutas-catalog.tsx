"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import {
  buildGoogleMapsDirectionsUrl,
  DIFICULTADES_RUTAS,
  REGIONES_RUTAS,
  type DificultadRuta,
  type RegionRuta,
  type Ruta,
  type SenalCelular,
  type TipoPiso,
} from "@/data/rutas";

function difficultyClass(dificultad: DificultadRuta) {
  if (dificultad === "Fácil") return "badge-easy";
  if (dificultad === "Intermedia") return "badge-mid";
  return "badge-hard";
}

function signalClass(senal: Ruta["senal_celular"]) {
  if (senal === "Buena") return "signal-good";
  if (senal === "Intermitente") return "signal-mid";
  return "signal-low";
}

type ModalDraft = {
  titulo: string;
  provincia: string;
  region: RegionRuta;
  km: number;
  tipo_piso: TipoPiso;
  nota_piso: string;
  mejor_epoca: string;
  estaciones: string;
  senal_celular: SenalCelular;
  dificultad: DificultadRuta;
  punto_encuentro_sugerido: string;
  descripcion_editorial: string;
  origenLat: string;
  origenLng: string;
  destinoLat: string;
  destinoLng: string;
  imagen_portada: string;
};

const EMPTY_DRAFT: ModalDraft = {
  titulo: "",
  provincia: "Tucumán",
  region: "NOA",
  km: 100,
  tipo_piso: "Asfalto",
  nota_piso: "",
  mejor_epoca: "Todo el año",
  estaciones: "",
  senal_celular: "Intermitente",
  dificultad: "Intermedia",
  punto_encuentro_sugerido: "",
  descripcion_editorial: "",
  origenLat: "",
  origenLng: "",
  destinoLat: "",
  destinoLng: "",
  imagen_portada: "/images/rutas/potrerillos.jpg",
};

function draftFromRuta(ruta: Ruta): ModalDraft {
  return {
    titulo: `${ruta.titulo} (Mi versión)`,
    provincia: ruta.provincia,
    region: ruta.region,
    km: ruta.km,
    tipo_piso: ruta.tipo_piso,
    nota_piso: ruta.nota_piso ?? "",
    mejor_epoca: ruta.mejor_epoca,
    estaciones: ruta.estaciones_clave.join(", "),
    senal_celular: ruta.senal_celular,
    dificultad: ruta.dificultad,
    punto_encuentro_sugerido: ruta.punto_encuentro_sugerido,
    descripcion_editorial: ruta.descripcion_editorial,
    origenLat: ruta.origen_coordenadas ? String(ruta.origen_coordenadas.lat) : "",
    origenLng: ruta.origen_coordenadas ? String(ruta.origen_coordenadas.lng) : "",
    destinoLat: ruta.destino_coordenadas ? String(ruta.destino_coordenadas.lat) : "",
    destinoLng: ruta.destino_coordenadas ? String(ruta.destino_coordenadas.lng) : "",
    imagen_portada: ruta.imagen_portada,
  };
}

export function RutasCatalog({ initialRutas }: { initialRutas: Ruta[] }) {
  const [rutas, setRutas] = useState<Ruta[]>(initialRutas);
  const [region, setRegion] = useState<"Todas" | RegionRuta>("Todas");
  const [provincia, setProvincia] = useState("Todas");
  const [dificultad, setDificultad] = useState<"Todas" | DificultadRuta>("Todas");
  const [search, setSearch] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"propose" | "customize">("propose");
  const [draft, setDraft] = useState<ModalDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState("");
  const [toast, setToast] = useState("");

  const availableProvinces = useMemo(() => {
    const base = region === "Todas" ? rutas : rutas.filter((r) => r.region === region);
    return ["Todas", ...Array.from(new Set(base.map((r) => r.provincia))).sort()];
  }, [rutas, region]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rutas.filter((ruta) => {
      const okRegion = region === "Todas" || ruta.region === region;
      const okProv = provincia === "Todas" || ruta.provincia === provincia;
      const okDif = dificultad === "Todas" || ruta.dificultad === dificultad;
      const okQuery =
        !q ||
        ruta.titulo.toLowerCase().includes(q) ||
        ruta.provincia.toLowerCase().includes(q) ||
        ruta.punto_encuentro_sugerido.toLowerCase().includes(q) ||
        ruta.descripcion_editorial.toLowerCase().includes(q);
      return okRegion && okProv && okDif && okQuery;
    });
  }, [rutas, region, provincia, dificultad, search]);

  function openPropose() {
    setModalMode("propose");
    setDraft(EMPTY_DRAFT);
    setModalError("");
    setModalOpen(true);
  }

  function openCustomize(ruta: Ruta) {
    setModalMode("customize");
    setDraft(draftFromRuta(ruta));
    setModalError("");
    setModalOpen(true);
  }

  async function saveModal(e: React.FormEvent) {
    e.preventDefault();
    setModalError("");
    setSaving(true);
    try {
      const payload = {
        titulo: draft.titulo.trim(),
        provincia: draft.provincia.trim(),
        region: draft.region,
        km: Number(draft.km),
        tipo_piso: draft.tipo_piso,
        nota_piso: draft.nota_piso.trim() || undefined,
        mejor_epoca: draft.mejor_epoca.trim() || "Todo el año",
        estaciones_clave: draft.estaciones
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        senal_celular: draft.senal_celular,
        dificultad: draft.dificultad,
        punto_encuentro_sugerido: draft.punto_encuentro_sugerido.trim() || draft.provincia.trim(),
        descripcion_editorial:
          draft.descripcion_editorial.trim() || `Ruta en ${draft.provincia.trim()}.`,
        imagen_portada: draft.imagen_portada,
        origen_coordenadas:
          draft.origenLat && draft.origenLng
            ? { lat: Number(draft.origenLat), lng: Number(draft.origenLng) }
            : undefined,
        destino_coordenadas:
          draft.destinoLat && draft.destinoLng
            ? { lat: Number(draft.destinoLat), lng: Number(draft.destinoLng) }
            : undefined,
      };

      const res = await fetch("/api/rutas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No pudimos guardar la ruta.");
      const created = data.ruta as Ruta;
      setRutas((prev) => [created, ...prev]);
      setModalOpen(false);
      setToast(
        modalMode === "customize"
          ? `Se guardó tu versión personalizada: "${created.titulo}".`
          : `¡Gracias! Tu ruta "${created.titulo}" quedó guardada como pendiente.`
      );
      setTimeout(() => setToast(""), 5000);
    } catch (err) {
      setModalError(err instanceof Error ? err.message : "Error al guardar la ruta.");
    } finally {
      setSaving(false);
    }
  }

  const previewMapsUrl = buildGoogleMapsDirectionsUrl({
    titulo: draft.titulo || "Ruta",
    provincia: draft.provincia || "Argentina",
    punto_encuentro_sugerido: draft.punto_encuentro_sugerido || draft.provincia || "Argentina",
    origen_coordenadas:
      draft.origenLat && draft.origenLng
        ? { lat: Number(draft.origenLat), lng: Number(draft.origenLng) }
        : undefined,
    destino_coordenadas:
      draft.destinoLat && draft.destinoLng
        ? { lat: Number(draft.destinoLat), lng: Number(draft.destinoLng) }
        : undefined,
  });

  return (
    <div>
      {toast && (
        <div className="prefill-banner" role="status">
          <span className="prefill-banner-icon">
            <Icon name="check" size={16} />
          </span>
          <span>{toast}</span>
        </div>
      )}

      {/* Search + Propose Row */}
      <div className="rutas-top-actions">
        <div className="rutas-search-box">
          <Icon name="compass" size={17} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por ruta, localidad o provincia…"
            aria-label="Buscar rutas"
          />
        </div>
        <button type="button" className="button button-dark button-small" onClick={openPropose}>
          <Icon name="plus" size={15} /> Proponer una ruta
        </button>
      </div>

      {/* Filters */}
      <div className="rutas-toolbar">
        <div className="rutas-filter-group">
          <span className="rutas-filter-label">REGIÓN</span>
          <div className="province-filters" role="group" aria-label="Filtrar por región">
            {REGIONES_RUTAS.map((item) => (
              <button
                key={item}
                type="button"
                className={`filter-chip ${region === item ? "is-active" : ""}`}
                onClick={() => {
                  setRegion(item);
                  setProvincia("Todas");
                }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="rutas-filter-group">
          <span className="rutas-filter-label">PROVINCIA</span>
          <div className="province-filters" role="group" aria-label="Filtrar por provincia">
            {availableProvinces.map((item) => (
              <button
                key={item}
                type="button"
                className={`filter-chip ${provincia === item ? "is-active" : ""}`}
                onClick={() => setProvincia(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        <div className="rutas-filter-group">
          <span className="rutas-filter-label">DIFICULTAD</span>
          <div className="province-filters" role="group" aria-label="Filtrar por dificultad">
            {DIFICULTADES_RUTAS.map((item) => (
              <button
                key={item}
                type="button"
                className={`filter-chip ${dificultad === item ? "is-active" : ""}`}
                onClick={() => setDificultad(item)}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results count */}
      <div className="rutas-count">
        Mostrando <strong>{filtered.length}</strong> de {rutas.length} rutas destacadas
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="no-results">
          <p>No encontramos rutas con esa combinación de filtros.</p>
          <button
            type="button"
            className="button button-outline"
            onClick={() => {
              setRegion("Todas");
              setProvincia("Todas");
              setDificultad("Todas");
              setSearch("");
            }}
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <div className="rutas-grid">
          {filtered.map((ruta, idx) => (
            <article key={ruta.id} className="ruta-card">
              <div className="ruta-card-media">
                <img src={ruta.imagen_portada} alt={ruta.titulo} className="ruta-card-img" />
                <div className="ruta-card-scrim" aria-hidden="true" />
                <div className="ruta-card-badges">
                  <span className="ruta-badge-province">
                    {ruta.provincia} · {ruta.region}
                    {ruta.estado === "pendiente" ? " · TU RUTA" : ""}
                  </span>
                  <span className={`ruta-badge-diff ${difficultyClass(ruta.dificultad)}`}>
                    {ruta.dificultad}
                  </span>
                </div>
                <span className="ruta-card-index" aria-hidden="true">
                  {String(idx + 1).padStart(2, "0")}
                </span>
              </div>

              <div className="ruta-card-body">
                <h2>{ruta.titulo}</h2>
                <p className="ruta-editorial-copy">{ruta.descripcion_editorial}</p>

                <div className="ruta-specs-grid">
                  <div className="ruta-spec">
                    <span className="ruta-spec-icon">
                      <Icon name="route" size={16} />
                    </span>
                    <div>
                      <small>Kilómetros</small>
                      <strong>{ruta.km} km</strong>
                    </div>
                  </div>
                  <div className="ruta-spec">
                    <span className="ruta-spec-icon">
                      <Icon name="compass" size={16} />
                    </span>
                    <div>
                      <small>Tipo de piso</small>
                      <strong>{ruta.tipo_piso}</strong>
                    </div>
                  </div>
                  <div className="ruta-spec">
                    <span className="ruta-spec-icon">
                      <Icon name="calendar" size={16} />
                    </span>
                    <div>
                      <small>Mejor época</small>
                      <strong>{ruta.mejor_epoca}</strong>
                    </div>
                  </div>
                  <div className="ruta-spec">
                    <span className={`ruta-spec-icon ${signalClass(ruta.senal_celular)}`}>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M5 12.55a11 11 0 0 1 14.08 0" />
                        <path d="M1.42 9a16 16 0 0 1 21.16 0" />
                        <path d="M8.53 16.11a6 6 0 0 1 6.95 0" />
                        <circle cx="12" cy="20" r="1" fill="currentColor" />
                      </svg>
                    </span>
                    <div>
                      <small>Señal celular</small>
                      <strong>{ruta.senal_celular}</strong>
                    </div>
                  </div>
                </div>

                {ruta.nota_piso && (
                  <p className="ruta-nota-piso">
                    <Icon name="alert" size={14} />
                    <span>{ruta.nota_piso}</span>
                  </p>
                )}

                <details className="ruta-fuel-details">
                  <summary>
                    <span className="ruta-fuel-summary-left">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.9"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <path d="M3 22h12" />
                        <path d="M4 9h10" />
                        <path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18" />
                        <path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2 2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5" />
                      </svg>
                      Estaciones de servicio clave ({ruta.estaciones_clave.length})
                    </span>
                    <span className="ruta-fuel-plus">+</span>
                  </summary>
                  <ul>
                    {ruta.estaciones_clave.map((estacion) => (
                      <li key={estacion}>{estacion}</li>
                    ))}
                  </ul>
                </details>

                <div className="ruta-maps-row">
                  <a
                    href={buildGoogleMapsDirectionsUrl(ruta)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ruta-maps-link"
                  >
                    <Icon name="pin" size={14} />
                    Ver origen → destino en Google Maps
                    <Icon name="arrowUp" size={13} />
                  </a>
                  <button
                    type="button"
                    className="ruta-custom-btn"
                    onClick={() => openCustomize(ruta)}
                  >
                    Personalizar
                  </button>
                </div>

                <div className="ruta-card-footer">
                  <div className="ruta-meeting-hint">
                    <Icon name="pin" size={14} />
                    <span>{ruta.punto_encuentro_sugerido}</span>
                  </div>
                  <Link
                    href={`/salidas/nueva?ruta=${encodeURIComponent(ruta.slug)}`}
                    className="button button-red button-shimmer ruta-cta-btn"
                  >
                    Armar salida en esta ruta
                    <Icon name="arrow" size={16} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal: Proponer / Personalizar ruta */}
      {modalOpen && (
        <div
          className="ruta-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={modalMode === "customize" ? "Personalizar ruta" : "Proponer una ruta"}
          onClick={() => setModalOpen(false)}
        >
          <div className="ruta-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ruta-modal-head">
              <div>
                <span className="eyebrow">
                  {modalMode === "customize" ? "TU VERSIÓN PERSONALIZADA" : "COMUNIDAD ViajAR"}
                </span>
                <h3>
                  {modalMode === "customize" ? "Personalizar ruta" : "Proponer una nueva ruta"}
                </h3>
              </div>
              <button
                type="button"
                className="maint-del-btn"
                onClick={() => setModalOpen(false)}
                aria-label="Cerrar modal"
              >
                <Icon name="close" size={16} />
              </button>
            </div>

            <form className="ruta-modal-form" onSubmit={saveModal}>
              <div className="ride-form-grid">
                <div className="field full">
                  <label htmlFor="m-titulo">Título de la ruta</label>
                  <input
                    id="m-titulo"
                    required
                    value={draft.titulo}
                    onChange={(e) => setDraft({ ...draft, titulo: e.target.value })}
                    placeholder="Ej: Circuito El Mollar y Tafí"
                  />
                </div>
                <div className="field">
                  <label htmlFor="m-prov">Provincia</label>
                  <input
                    id="m-prov"
                    required
                    value={draft.provincia}
                    onChange={(e) => setDraft({ ...draft, provincia: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="m-reg">Región</label>
                  <select
                    id="m-reg"
                    value={draft.region}
                    onChange={(e) => setDraft({ ...draft, region: e.target.value as RegionRuta })}
                  >
                    <option>NOA</option>
                    <option>Cuyo</option>
                    <option>Centro</option>
                    <option>Patagonia</option>
                    <option>Litoral</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="m-km">Kilómetros</label>
                  <input
                    id="m-km"
                    type="number"
                    min="1"
                    required
                    value={draft.km}
                    onChange={(e) => setDraft({ ...draft, km: Number(e.target.value) || 0 })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="m-dif">Dificultad</label>
                  <select
                    id="m-dif"
                    value={draft.dificultad}
                    onChange={(e) =>
                      setDraft({ ...draft, dificultad: e.target.value as DificultadRuta })
                    }
                  >
                    <option>Fácil</option>
                    <option>Intermedia</option>
                    <option>Exigente</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="m-piso">Tipo de piso</label>
                  <select
                    id="m-piso"
                    value={draft.tipo_piso}
                    onChange={(e) => setDraft({ ...draft, tipo_piso: e.target.value as TipoPiso })}
                  >
                    <option>Asfalto</option>
                    <option>Ripio</option>
                    <option>Mixto</option>
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="m-senal">Señal celular</label>
                  <select
                    id="m-senal"
                    value={draft.senal_celular}
                    onChange={(e) =>
                      setDraft({ ...draft, senal_celular: e.target.value as SenalCelular })
                    }
                  >
                    <option>Buena</option>
                    <option>Intermitente</option>
                    <option>Sin señal en tramos</option>
                  </select>
                </div>
                <div className="field full">
                  <label htmlFor="m-nota">Nota de piso (opcional)</label>
                  <input
                    id="m-nota"
                    value={draft.nota_piso}
                    onChange={(e) => setDraft({ ...draft, nota_piso: e.target.value })}
                    placeholder="Ej: Tramos deteriorados después de El Infiernillo"
                  />
                </div>
                <div className="field full">
                  <label htmlFor="m-enc">Punto de encuentro sugerido</label>
                  <input
                    id="m-enc"
                    value={draft.punto_encuentro_sugerido}
                    onChange={(e) =>
                      setDraft({ ...draft, punto_encuentro_sugerido: e.target.value })
                    }
                    placeholder="Ej: YPF Acheral, Tucumán"
                  />
                </div>
                <div className="field full">
                  <label htmlFor="m-est">Estaciones clave (separadas por coma)</label>
                  <input
                    id="m-est"
                    value={draft.estaciones}
                    onChange={(e) => setDraft({ ...draft, estaciones: e.target.value })}
                    placeholder="YPF Acheral, YPF Tafí del Valle"
                  />
                </div>
                <div className="field">
                  <label htmlFor="m-olat">Origen Lat (Google Maps)</label>
                  <input
                    id="m-olat"
                    value={draft.origenLat}
                    onChange={(e) => setDraft({ ...draft, origenLat: e.target.value })}
                    placeholder="-27.1149"
                  />
                </div>
                <div className="field">
                  <label htmlFor="m-olng">Origen Lng (Google Maps)</label>
                  <input
                    id="m-olng"
                    value={draft.origenLng}
                    onChange={(e) => setDraft({ ...draft, origenLng: e.target.value })}
                    placeholder="-65.4581"
                  />
                </div>
                <div className="field">
                  <label htmlFor="m-dlat">Destino Lat (Google Maps)</label>
                  <input
                    id="m-dlat"
                    value={draft.destinoLat}
                    onChange={(e) => setDraft({ ...draft, destinoLat: e.target.value })}
                    placeholder="-26.5919"
                  />
                </div>
                <div className="field">
                  <label htmlFor="m-dlng">Destino Lng (Google Maps)</label>
                  <input
                    id="m-dlng"
                    value={draft.destinoLng}
                    onChange={(e) => setDraft({ ...draft, destinoLng: e.target.value })}
                    placeholder="-65.9194"
                  />
                </div>
                <div className="field full">
                  <label htmlFor="m-desc">Descripción editorial</label>
                  <textarea
                    id="m-desc"
                    rows={3}
                    value={draft.descripcion_editorial}
                    onChange={(e) =>
                      setDraft({ ...draft, descripcion_editorial: e.target.value })
                    }
                    placeholder="Contá qué hace especial a este recorrido…"
                  />
                </div>
              </div>

              {modalError && <p className="form-error">{modalError}</p>}

              <div className="ruta-modal-foot">
                <a
                  href={previewMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ruta-maps-link"
                >
                  <Icon name="pin" size={14} /> Probar en Google Maps
                </a>
                <div className="ruta-modal-btns">
                  <button
                    type="button"
                    className="button button-outline button-small"
                    onClick={() => setModalOpen(false)}
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="button button-red button-small"
                    disabled={saving}
                  >
                    {saving ? "Guardando…" : "Guardar ruta"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
