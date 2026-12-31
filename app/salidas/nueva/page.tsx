import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/icons";
import { RideForm } from "@/components/ride-form";
import { getCurrentUser } from "@/lib/auth";
import { findRutaInDb } from "@/lib/rutas-db";

export const dynamic = "force-dynamic";

export default async function NewRidePage({
  searchParams,
}: {
  searchParams: Promise<{ ruta?: string | string[] }>;
}) {
  const params = await searchParams;
  const rutaSlug = Array.isArray(params.ruta) ? params.ruta[0] : params.ruta;
  const user = await getCurrentUser();
  const initialRuta = await findRutaInDb(rutaSlug, user?.id);
  const nextPath = initialRuta
    ? `/salidas/nueva?ruta=${encodeURIComponent(initialRuta.slug)}`
    : "/salidas/nueva";

  if (!user) redirect(`/ingresar?next=${encodeURIComponent(nextPath)}`);

  return (
    <main className="page-shell new-ride-page">
      <Link className="back-link" href={initialRuta ? "/rutas" : "/salidas"}>
        <Icon name="arrow" size={15} style={{ transform: "rotate(180deg)" }} />{" "}
        {initialRuta ? "Volver a rutas destacadas" : "Todas las salidas"}
      </Link>
      <div className="new-ride-grid">
        <header className="new-ride-intro">
          <span className="eyebrow">
            <span className="section-number">ViajAR</span> / SUMAR UNA RUTA
          </span>
          <h1>
            La salida
            <br />
            la armás <em>vos.</em>
          </h1>
          <p>
            Compartí el plan con la comunidad. Sumá un punto de encuentro claro, el ritmo y los detalles para que cada rider sepa qué esperar.
          </p>
          <div className="new-ride-tip">
            <Icon name="shield" size={18} />
            <span>
              Publicar una salida implica organizarla con cuidado y respetar las normas viales.
            </span>
          </div>
        </header>
        <section className="new-ride-form-panel">
          <RideForm initialRuta={initialRuta} />
        </section>
      </div>
    </main>
  );
}
