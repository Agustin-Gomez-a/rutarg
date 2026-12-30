import Link from "next/link";
import { redirect } from "next/navigation";
import { Icon } from "@/components/icons";
import { LiveRideControl } from "@/components/live-ride-control";
import { getCurrentUser } from "@/lib/auth";
import { getMyActiveSession } from "@/lib/live";

export const dynamic = "force-dynamic";

export default async function LiveRidePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/ingresar?next=%2Fmi-garage%2Frodar");
  const session = await getMyActiveSession(user.id);
  return <main className="page-shell live-ride-page">
    <Link className="back-link" href="/mi-garage"><Icon name="arrow" size={15} style={{ transform: "rotate(180deg)" }} /> Mi garage</Link>
    <div className="live-page-layout"><header className="live-page-intro"><span className="eyebrow"><span className="section-number">RUTARG</span> / MODO SOLO</span><h1>Vos rodás.<br /><em>Ellos acompañan.</em></h1><p>Compartí un enlace temporal para que tu gente pueda ver tu última ubicación mientras estás en ruta. Necesitás tener esta página abierta para actualizar el recorrido.</p><div className="live-howto"><span><b>01</b> Activá el GPS</span><span><b>02</b> Compartí el enlace</span><span><b>03</b> Finalizá para cortar</span></div></header>
      <LiveRideControl initialSession={session} />
    </div>
    <section className="live-safety-note"><Icon name="alert" size={18} /><p><strong>Seguridad primero.</strong> Este enlace comparte ubicación precisa con cualquier persona que lo reciba. Elegí con quién compartirlo y detené la rodada al llegar. RUTARG no llama a emergencias ni supervisa el viaje.</p></section>
  </main>;
}
