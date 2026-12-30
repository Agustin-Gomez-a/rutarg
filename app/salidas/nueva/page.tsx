import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/icons";
import { RideForm } from "@/components/ride-form";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function NewRidePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar?next=%2Fsalidas%2Fnueva");
  return <main className="page-shell new-ride-page">
    <Link className="back-link" href="/salidas"><Icon name="arrow" size={15} style={{ transform: "rotate(180deg)" }} /> Todas las salidas</Link>
    <div className="new-ride-grid"><header className="new-ride-intro"><span className="eyebrow"><span className="section-number">RUTARG</span> / SUMAR UNA RUTA</span><h1>La salida<br />la armás <em>vos.</em></h1><p>Compartí el plan con la comunidad. Sumá un punto de encuentro claro, el ritmo y los detalles para que cada rider sepa qué esperar.</p><div className="new-ride-tip"><Icon name="shield" size={18} /><span>Publicar una salida implica organizarla con cuidado y respetar las normas viales.</span></div></header><section className="new-ride-form-panel"><RideForm /></section></div>
  </main>;
}
