import Link from "next/link";
import { notFound } from "next/navigation";
import { Icon } from "@/components/icons";
import { JoinRideButton } from "@/components/join-ride-button";
import { WeatherWidget } from "@/components/weather-widget";
import { formatRideDate, formatRideTime } from "@/lib/demo-data";
import { findRide } from "@/lib/rides";

export default async function RideDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ride = await findRide(id);
  if (!ride) notFound();
  return <main className="page-shell ride-detail-page">
    <div className="ride-detail-top"><Link className="back-link" href="/salidas"><Icon name="arrow" size={15} style={{ transform: "rotate(180deg)" }} /> Todas las salidas</Link><span className="eyebrow"><span className="status-dot active" /> SALIDA ABIERTA</span></div>
    <div className="ride-detail-layout">
      <article className="ride-detail-main">
        <span className="eyebrow"><span className="section-number">{ride.province}</span> / SALIDA COMUNITARIA</span>
        <h1>{ride.title}</h1>
        <p>{ride.description}</p>
        <div className="ride-detail-meta"><span className="meta-chip"><Icon name="calendar" size={16} />{formatRideDate(ride.date)} · {formatRideTime(ride.date)} h</span><span className="meta-chip"><Icon name="route" size={16} />{ride.distanceKm} km</span><span className="meta-chip"><Icon name="compass" size={16} />{ride.difficulty}</span>{ride.capacity && <span className="meta-chip"><Icon name="people" size={16} />Cupo {ride.capacity}</span>}</div>
        <div className="route-info-box"><h2>El punto de encuentro</h2><p><Icon name="pin" size={16} /> {ride.meetingPoint}</p><p>Revisá con quien organiza los detalles finales antes de salir. Llegá con combustible y documentación al día.</p></div>
        <div className="route-info-box route-notes"><h2>Sobre el recorrido</h2><p>{ride.distanceKm} km estimados · Dificultad {ride.difficulty.toLowerCase()}. La distancia puede variar según el punto de regreso y las paradas que acuerde el grupo.</p></div>
        <WeatherWidget province={ride.province} />
      </article>
      <aside className="ride-aside"><span className="eyebrow"><Icon name="calendar" size={15} /> RESERVÁ TU LUGAR</span><h2>Nos vemos en la ruta.</h2><p>Sumate a la lista para confirmar que vas a participar.</p><JoinRideButton rideId={ride.id} /><div className="ride-organizer"><span className="ride-organizer-mark">{ride.organizerName.slice(0, 1)}</span><span><small>Organiza esta salida</small><strong>{ride.organizerName}</strong></span></div>{!process.env.DATABASE_URL && <p className="ride-disclaimer">Ficha de muestra para la demo. Confirmá fecha y condiciones con quien organiza.</p>}</aside>
    </div>
  </main>;
}
