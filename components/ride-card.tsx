import Link from "next/link";
import { formatRideDate, formatRideTime, type Ride } from "@/lib/demo-data";
import { Icon } from "@/components/icons";

export function RideCard({ ride, index = 0 }: { ride: Ride; index?: number }) {
  return (
    <article className="ride-card">
      <div className="ride-card-topline"><span className="eyebrow">{ride.province}</span><span className="ride-index">0{index + 1}</span></div>
      <Link className="ride-card-title" href={`/salidas/${ride.id}`}>{ride.title}</Link>
      <div className="ride-details">
        <span><Icon name="calendar" size={16} />{formatRideDate(ride.date)} · {formatRideTime(ride.date)} h</span>
        <span><Icon name="route" size={16} />{ride.distanceKm} km · {ride.difficulty}</span>
        <span><Icon name="pin" size={16} />{ride.meetingPoint}</span>
      </div>
      <div className="ride-card-footer"><span className="organizer"><span className="organizer-avatar">{ride.organizerName.slice(0, 1)}</span> Organiza <strong>{ride.organizerName}</strong></span><Link href={`/salidas/${ride.id}`} className="text-link" aria-label={`Ver ${ride.title}`}><Icon name="arrowUp" size={18} /></Link></div>
    </article>
  );
}
