export type Ride = {
  id: string;
  title: string;
  province: string;
  date: string;
  distanceKm: number;
  meetingPoint: string;
  organizerName: string;
  description: string;
  difficulty: string;
  capacity?: number;
};

export const demoRides: Ride[] = [
  {
    id: "vuelta-potrerillos",
    title: "Vuelta al dique Potrerillos",
    province: "Mendoza",
    date: "2026-12-12T08:30:00-03:00",
    distanceKm: 124,
    meetingPoint: "YPF Acceso Sur, Godoy Cruz",
    organizerName: "Andes Riders",
    description: "Una mañana entre montaña y espejo de agua. Ritmo tranquilo, paradas para fotos y café al llegar.",
    difficulty: "Fácil",
    capacity: 18,
  },
  {
    id: "cafayate-curvas",
    title: "Cafayate entre curvas",
    province: "Salta",
    date: "2026-12-19T06:30:00-03:00",
    distanceKm: 188,
    meetingPoint: "Plaza 9 de Julio, Salta",
    organizerName: "Norte en Moto",
    description: "Salida de día completo por la quebrada. Tanque lleno, documentación al día y ganas de disfrutar el camino.",
    difficulty: "Intermedia",
    capacity: 12,
  },
  {
    id: "sierras-ventania",
    title: "Amanecer en Sierra de la Ventana",
    province: "Buenos Aires",
    date: "2027-01-10T07:00:00-03:00",
    distanceKm: 156,
    meetingPoint: "YPF Ruta 76, Tornquist",
    organizerName: "Sur Rodante",
    description: "Curvas serranas y desayuno compartido. Vení con equipo para clima cambiante y tanque completo.",
    difficulty: "Intermedia",
    capacity: 20,
  },
  {
    id: "costa-entre-rios",
    title: "Río y termas, por la costa",
    province: "Entre Ríos",
    date: "2027-01-24T08:00:00-03:00",
    distanceKm: 96,
    meetingPoint: "Costanera de Colón",
    organizerName: "Litoral Motero",
    description: "Una vuelta corta para conocer gente nueva y terminar el día a orillas del río.",
    difficulty: "Fácil",
    capacity: 24,
  },
];

export const provinces = ["Todas", ...Array.from(new Set(demoRides.map((ride) => ride.province)))];

export function getRide(id: string) {
  return demoRides.find((ride) => ride.id === id);
}

export function formatRideDate(value: string) {
  return new Intl.DateTimeFormat("es-AR", {
    weekday: "short",
    day: "2-digit",
    month: "short",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date(value));
}

export function formatRideTime(value: string) {
  return new Intl.DateTimeFormat("es-AR", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date(value));
}
