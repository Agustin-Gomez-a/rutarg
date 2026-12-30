"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import {
  DIFICULTADES_RUTAS,
  PROVINCIAS_RUTAS,
  type DificultadRuta,
  type Ruta,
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

export function RutasCatalog({ rutas }: { rutas: Ruta[] }) {
  const [provincia, setProvincia] = useState("Todas");
  const [dificultad, setDificultad] = useState<"Todas" | DificultadRuta>("Todas");

  const filtered = useMemo(() => {
    return rutas.filter((ruta) => {
      const okProv = provincia === "Todas" || ruta.provincia === provincia;
      const okDif = dificultad === "Todas" || ruta.dificultad === dificultad;
      return okProv && okDif;
    });
  }, [rutas, provincia, dificultad]);

  return (
    <div>
      {/* Filters */}
      <div className="rutas-toolbar">
        <div className="rutas-filter-group">
          <span className="rutas-filter-label">PROVINCIA</span>
          <div className="province-filters" role="group" aria-label="Filtrar por provincia">
            {PROVINCIAS_RUTAS.map((item) => (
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
              setProvincia("Todas");
              setDificultad("Todas");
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
                  <span className="ruta-badge-province">{ruta.provincia} · {ruta.region}</span>
                  <span className={`ruta-badge-diff ${difficultyClass(ruta.dificultad)}`}>
                    {ruta.dificultad}
                  </span>
                </div>
                <span className="ruta-card-index" aria-hidden="true">0{idx + 1}</span>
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
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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

                <details className="ruta-fuel-details">
                  <summary>
                    <span className="ruta-fuel-summary-left">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
    </div>
  );
}
