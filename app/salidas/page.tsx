import Link from "next/link";
import { Icon } from "@/components/icons";
import { RideBoard } from "@/components/ride-board";
import { listRides } from "@/lib/rides";

export const dynamic = "force-dynamic";

export default async function RidesPage() {
  const rides = await listRides();
  return <main className="page-shell rides-page">
    <Link className="back-link" href="/"><Icon name="arrow" size={15} style={{ transform: "rotate(180deg)" }} /> Inicio</Link>
    <header className="page-intro"><div><span className="eyebrow"><span className="section-number">ViajAR</span> / CALENDARIO ABIERTO</span><h1>La próxima salida<br />puede ser <em>la tuya.</em></h1><p>Encontrá caminos compartidos, conocé a quienes los organizan y sumate a rodar a tu ritmo.</p></div><Link className="button button-dark publish-ride-button" href="/salidas/nueva">Publicar una salida <Icon name="plus" size={17} /></Link></header>
    <RideBoard rides={rides} />
    <p className="rides-disclaimer">{process.env.DATABASE_URL ? "Confirmá siempre fecha, requisitos y condiciones con quien organiza." : "Salidas de muestra para la demo. Confirmá siempre fecha, requisitos y condiciones con quien organiza."}</p>
  </main>;
}
