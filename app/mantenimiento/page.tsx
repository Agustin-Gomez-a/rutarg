import type { Metadata } from "next";
import { MantenimientoHub } from "@/components/mantenimiento-hub";
import { getCurrentUser } from "@/lib/auth";
import { listUserMotorcycles } from "@/lib/motos";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mantenimiento, limpieza y papeles — ViajAR",
  description:
    "Llevá el control de aceite, cadena, limpieza, VTV, seguro y cálculo de combustible conectado a tu Odómetro TFT.",
};

type ValidTab = "service" | "bitacora" | "limpieza" | "papeles" | "combustible";

export default async function MantenimientoPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string | string[] }>;
}) {
  const params = await searchParams;
  const raw = Array.isArray(params.tab) ? params.tab[0] : params.tab;
  const allowed: ValidTab[] = ["service", "bitacora", "limpieza", "papeles", "combustible"];
  const initialTab: ValidTab = allowed.includes(raw as ValidTab) ? (raw as ValidTab) : "service";

  const user = await getCurrentUser();
  const userMotos = user ? await listUserMotorcycles(user.id) : [];

  return (
    <main className="page-shell maint-page">
      <header className="rutas-hero">
        <div className="rutas-hero-copy">
          <span className="eyebrow rutas-eyebrow">
            <span className="kicker-line" />
            CUIDADO DE TU MOTO
          </span>
          <h1>
            Mantenimiento <em>y ruta.</em>
          </h1>
          <p>
            Todo en un solo lugar: plan de service sincronizado con tu odómetro, historial de gastos, guía de limpieza, vencimientos de papeles y calculadora de nafta inteligente.
          </p>
        </div>
      </header>

      <MantenimientoHub
        initialTab={initialTab}
        isLoggedIn={Boolean(user)}
        userName={user?.name ?? null}
        userMotos={userMotos}
      />
    </main>
  );
}
