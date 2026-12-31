import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { RutasCatalog } from "@/components/rutas-catalog";
import { getCurrentUser } from "@/lib/auth";
import { listRutas } from "@/lib/rutas-db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Rutas destacadas · Hoja de ruta Argentina — ViajAR",
  description:
    "Descubrí las rutas en moto más icónicas de Argentina por región, con estaciones clave, señal celular, Google Maps y dificultad.",
};

export default async function RutasPage() {
  const user = await getCurrentUser();
  const rutas = await listRutas(user?.id);
  const provincesCount = new Set(rutas.map((r) => r.provincia)).size;

  return (
    <main className="page-shell rutas-page">
      <header className="rutas-hero">
        <div className="rutas-hero-copy">
          <span className="eyebrow rutas-eyebrow">
            <span className="kicker-line" />
            HOJA DE RUTA · ARGENTINA
          </span>
          <h1>
            Rutas <em>destacadas.</em>
          </h1>
          <p>
            Fichas editoriales pensadas para salir en moto: kilómetros reales, estaciones de servicio clave, tipo de piso, señal celular y recorrido directo en Google Maps.
          </p>
        </div>
        <div className="rutas-hero-aside">
          <div className="rutas-hero-stat">
            <strong>{rutas.length}</strong>
            <span>trazados curados</span>
          </div>
          <div className="rutas-hero-stat">
            <strong>{rutas.reduce((acc, r) => acc + r.km, 0)} km</strong>
            <span>en {provincesCount} provincias</span>
          </div>
          <Link href="/mantenimiento?tab=combustible" className="button button-outline button-small">
            Calcular nafta <Icon name="arrowUp" size={14} />
          </Link>
        </div>
      </header>

      <RutasCatalog initialRutas={rutas} />

      <section className="rutas-bottom-note">
        <Icon name="shield" size={20} />
        <p>
          <strong>Antes de salir:</strong> verificá el estado del camino y el pronóstico de viento en alta montaña. En tramos como 7 Lagos, Cuesta de Lipán o Cuesta de Miranda, salí siempre con tanque lleno.
        </p>
        <Link href="/mantenimiento" className="text-link text-link-wide">
          Ir a Mantenimiento <Icon name="arrow" size={15} />
        </Link>
      </section>
    </main>
  );
}
