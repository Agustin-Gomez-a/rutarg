import "server-only";

import { demoRides, type Ride } from "@/lib/demo-data";
import { getDb } from "@/lib/db";
import { getLocalJoinedRideIds, getLocalRide, getLocalRides } from "@/lib/auth";
import type { PublicUser } from "@/lib/auth";
import { randomUUID } from "node:crypto";

type DatabaseRide = {
  id: string;
  title: string;
  province: string;
  date: string | Date;
  distanceKm: number;
  meetingPoint: string;
  organizerName: string;
  description: string;
  difficulty: string;
  capacity: number | null;
};

function asRide(row: DatabaseRide): Ride {
  return { ...row, date: new Date(row.date).toISOString(), capacity: row.capacity ?? undefined };
}

export async function listRides(): Promise<Ride[]> {
  if (process.env.DATABASE_URL) {
    const rows = await getDb()`
      SELECT id, title, province, date, distance_km AS "distanceKm", meeting_point AS "meetingPoint",
        organizer_name AS "organizerName", description, difficulty, capacity
      FROM rides ORDER BY date ASC
    `;
    return (rows as unknown as DatabaseRide[]).map(asRide);
  }
  return [...demoRides, ...getLocalRides()].sort((a, b) => a.date.localeCompare(b.date));
}

export async function findRide(id: string): Promise<Ride | null> {
  if (process.env.DATABASE_URL) {
    const rows = await getDb()`
      SELECT id, title, province, date, distance_km AS "distanceKm", meeting_point AS "meetingPoint",
        organizer_name AS "organizerName", description, difficulty, capacity
      FROM rides WHERE id = ${id} LIMIT 1
    `;
    return rows.length ? asRide(rows[0] as unknown as DatabaseRide) : null;
  }
  return getLocalRide(id) ?? demoRides.find((ride) => ride.id === id) ?? null;
}

export async function getJoinedRideIds(userId: string): Promise<string[]> {
  if (process.env.DATABASE_URL) {
    const rows = await getDb()`SELECT ride_id AS id FROM ride_participants WHERE user_id = ${userId} ORDER BY created_at DESC`;
    return rows.map((row) => String(row.id));
  }
  return getLocalJoinedRideIds(userId);
}

export async function createRide(input: {
  title: string;
  province: string;
  date: string;
  distanceKm: number;
  meetingPoint: string;
  description: string;
  difficulty: string;
  capacity?: number;
}, organizer: PublicUser): Promise<Ride> {
  const title = input.title.trim();
  const province = input.province.trim();
  const meetingPoint = input.meetingPoint.trim();
  const description = input.description.trim();
  const date = new Date(input.date);
  if (title.length < 5 || title.length > 100) throw new Error("El título debe tener entre 5 y 100 caracteres.");
  if (province.length < 2 || province.length > 60) throw new Error("Ingresá una provincia.");
  if (meetingPoint.length < 4 || meetingPoint.length > 140) throw new Error("Ingresá un punto de encuentro claro.");
  if (!Number.isFinite(date.getTime()) || date.getTime() < Date.now() + 30 * 60 * 1000) throw new Error("Elegí una fecha futura, al menos 30 minutos desde ahora.");
  if (!Number.isInteger(input.distanceKm) || input.distanceKm < 1 || input.distanceKm > 3000) throw new Error("La distancia debe ser un número entre 1 y 3000 km.");
  if (!description || description.length > 1200) throw new Error("Agregá una descripción de hasta 1200 caracteres.");
  if (!["Fácil", "Intermedia", "Avanzada"].includes(input.difficulty)) throw new Error("Elegí un nivel de dificultad.");
  if (input.capacity !== undefined && (!Number.isInteger(input.capacity) || input.capacity < 2 || input.capacity > 300)) throw new Error("El cupo debe ser de 2 a 300 riders.");
  const id = `salida-${randomUUID()}`;
  const ride: Ride = {
    id, title, province, date: date.toISOString(), distanceKm: input.distanceKm, meetingPoint,
    organizerName: organizer.name, description, difficulty: input.difficulty, capacity: input.capacity,
  };

  if (process.env.DATABASE_URL) {
    const rows = await getDb()`
      INSERT INTO rides (id, title, province, date, distance_km, meeting_point, organizer_name, description, difficulty, capacity, organizer_id)
      VALUES (${id}, ${title}, ${province}, ${date.toISOString()}, ${input.distanceKm}, ${meetingPoint}, ${organizer.name}, ${description}, ${input.difficulty}, ${input.capacity ?? null}, ${organizer.id})
      RETURNING id, title, province, date, distance_km AS "distanceKm", meeting_point AS "meetingPoint",
        organizer_name AS "organizerName", description, difficulty, capacity
    `;
    if (!rows.length) throw new Error("No pudimos publicar la salida.");
    return asRide(rows[0] as unknown as DatabaseRide);
  }
  if (process.env.NODE_ENV === "production") throw new Error("Publicar salidas requiere DATABASE_URL en producción.");
  const { saveLocalRide } = await import("@/lib/auth");
  saveLocalRide(ride);
  return ride;
}
