import "dotenv/config";
import { neon } from "@neondatabase/serverless";
import bcrypt from "bcryptjs";
import { demoRides } from "../lib/demo-data";

if (!process.env.DATABASE_URL) {
  throw new Error("Configurá DATABASE_URL en .env antes de ejecutar npm run db:seed.");
}

const sql = neon(process.env.DATABASE_URL);
const users = [
  { id: "demo-rodar-sur", username: "rodar.sur", name: "Lucía Fernández", bikeModel: "Royal Enfield Himalayan 450", city: "Mendoza" },
  { id: "demo-andres-mza", username: "andres.mza", name: "Andrés Quiroga", bikeModel: "Honda CB 500X", city: "Godoy Cruz" },
];

async function main() {
  const demoPasswordHash = await bcrypt.hash("rutarg2026", 12);
  for (const user of users) {
    await sql`
      INSERT INTO users (id, username, password_hash, name, bike_model, city)
      VALUES (${user.id}, ${user.username}, ${demoPasswordHash}, ${user.name}, ${user.bikeModel}, ${user.city})
      ON CONFLICT (username) DO UPDATE SET name = EXCLUDED.name, bike_model = EXCLUDED.bike_model, city = EXCLUDED.city
    `;
  }

  for (const ride of demoRides) {
    await sql`
      INSERT INTO rides (id, title, province, date, distance_km, meeting_point, organizer_name, description, difficulty, capacity)
      VALUES (${ride.id}, ${ride.title}, ${ride.province}, ${ride.date}, ${ride.distanceKm}, ${ride.meetingPoint}, ${ride.organizerName}, ${ride.description}, ${ride.difficulty}, ${ride.capacity ?? null})
      ON CONFLICT (id) DO UPDATE SET title = EXCLUDED.title, province = EXCLUDED.province, date = EXCLUDED.date,
        distance_km = EXCLUDED.distance_km, meeting_point = EXCLUDED.meeting_point, organizer_name = EXCLUDED.organizer_name,
        description = EXCLUDED.description, difficulty = EXCLUDED.difficulty, capacity = EXCLUDED.capacity
    `;
  }

  console.log(`Demo cargada: ${users.length} riders, ${demoRides.length} salidas. Contraseña: rutarg2026`);
}

main().catch((error) => {
  console.error("No se pudo cargar la demo:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
