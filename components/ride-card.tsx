import Link from "next/link";
import { formatRideDate, formatRideTime, type Ride } from "@/lib/demo-data";
import { Icon } from "@/components/icons";

const RIDE_HOVER_IMAGES = [
  "/images/potrerillos.jpg",
  "/images/cafayate.jpg",
  "/images/sierra-ventana.jpg",
];

function getRideHoverImage(ride: Ride, index: number) {
  const title = ride.title.toLowerCase();
  if (title.includes("potrerillos")) return "/images/potrerillos.jpg";
  if (title.includes("cafayate")) return "/images/cafayate.jpg";
  if (title.includes("sierra")) return "/images/sierra-ventana.jpg";
  return RIDE_HOVER_IMAGES[index % RIDE_HOVER_IMAGES.length];
}

export function RideCard({ ride, index = 0 }: { ride: Ride; index?: number }) {
  const hoverImage = getRideHoverImage(ride, index);

  return (
    <article className="ride-card">
      <span className="ride-card-accent" aria-hidden="true" />
      <div className="ride-card-media" aria-hidden="true">
        <img src={hoverImage} alt="" className="ride-card-bg is-active" />
        <div className="ride-card-overlay" />
      </div>
      <div className="ride-card-content">
        <div className="ride-card-topline">
          <span className="eyebrow">{ride.province}</span>
          <span className="ride-index">0{index + 1}</span>
        </div>
        <Link className="ride-card-title" href={`/salidas/${ride.id}`}>
          {ride.title}
        </Link>
        <div className="ride-details">
          <span>
            <Icon name="calendar" size={16} />
            {formatRideDate(ride.date)} · {formatRideTime(ride.date)} h
          </span>
          <span>
            <Icon name="route" size={16} />
            {ride.distanceKm} km · {ride.difficulty}
          </span>
          <span>
            <Icon name="pin" size={16} />
            {ride.meetingPoint}
          </span>
        </div>
        <div className="ride-card-footer">
          <span className="organizer">
            <span className="organizer-avatar">{ride.organizerName.slice(0, 1)}</span>
            <span>
              Organiza <strong>{ride.organizerName}</strong>
            </span>
          </span>
          <Link href={`/salidas/${ride.id}`} className="text-link ride-card-arrow" aria-label={`Ver ${ride.title}`}>
            <Icon name="arrowUp" size={18} />
          </Link>
        </div>
      </div>
    </article>
  );
}
