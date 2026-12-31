import "server-only";

import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";

export type UserMotorcycle = {
  id: string;
  userId: string;
  brand: string;
  model: string;
  year: number;
  displacementCc: number | null;
  odometerKm: number;
  serviceIntervalKm: number;
  nextServiceKm: number;
  fuelTankL: number | null;
  consumptionKml: number | null;
  plate: string | null;
  notes: string | null;
  isPrimary: boolean;
};

type DbRow = {
  id: string;
  userId: string;
  brand: string;
  model: string;
  year: number;
  displacementCc: number | null;
  odometerKm: string | number;
  serviceIntervalKm: number;
  nextServiceKm: number;
  fuelTankL: string | number | null;
  consumptionKml: string | number | null;
  plate: string | null;
  notes: string | null;
  isPrimary: boolean;
};

function mapRow(r: DbRow): UserMotorcycle {
  return {
    id: r.id,
    userId: r.userId,
    brand: r.brand,
    model: r.model,
    year: Number(r.year),
    displacementCc: r.displacementCc ? Number(r.displacementCc) : null,
    odometerKm: Number(r.odometerKm),
    serviceIntervalKm: Number(r.serviceIntervalKm),
    nextServiceKm: Number(r.nextServiceKm),
    fuelTankL: r.fuelTankL !== null ? Number(r.fuelTankL) : null,
    consumptionKml: r.consumptionKml !== null ? Number(r.consumptionKml) : null,
    plate: r.plate,
    notes: r.notes,
    isPrimary: Boolean(r.isPrimary),
  };
}

export async function listUserMotorcycles(userId: string): Promise<UserMotorcycle[]> {
  if (!process.env.DATABASE_URL) return [];
  const rows = await getDb()`
    SELECT
      id,
      user_id AS "userId",
      brand,
      model,
      year,
      displacement_cc AS "displacementCc",
      odometer_km AS "odometerKm",
      service_interval_km AS "serviceIntervalKm",
      next_service_km AS "nextServiceKm",
      fuel_tank_l AS "fuelTankL",
      consumption_kml AS "consumptionKml",
      plate,
      notes,
      is_primary AS "isPrimary"
    FROM user_motorcycles
    WHERE user_id = ${userId}
    ORDER BY is_primary DESC, created_at DESC
  `;
  return (rows as unknown as DbRow[]).map(mapRow);
}

export async function createUserMotorcycle(
  userId: string,
  input: {
    brand: string;
    model: string;
    year: number;
    displacementCc?: number | null;
    odometerKm: number;
    serviceIntervalKm: number;
    nextServiceKm: number;
    fuelTankL?: number | null;
    consumptionKml?: number | null;
    plate?: string | null;
    notes?: string | null;
    isPrimary?: boolean;
  }
): Promise<UserMotorcycle> {
  const sql = getDb();
  const id = `moto-${randomUUID()}`;
  const isPrimary = Boolean(input.isPrimary);

  if (isPrimary) {
    await sql`UPDATE user_motorcycles SET is_primary = false WHERE user_id = ${userId}`;
  }

  const rows = await sql`
    INSERT INTO user_motorcycles (
      id, user_id, brand, model, year, displacement_cc,
      odometer_km, service_interval_km, next_service_km,
      fuel_tank_l, consumption_kml, plate, notes, is_primary
    ) VALUES (
      ${id}, ${userId}, ${input.brand}, ${input.model}, ${input.year},
      ${input.displacementCc ?? null}, ${input.odometerKm}, ${input.serviceIntervalKm},
      ${input.nextServiceKm}, ${input.fuelTankL ?? null}, ${input.consumptionKml ?? null},
      ${input.plate ?? null}, ${input.notes ?? null}, ${isPrimary}
    )
    RETURNING
      id,
      user_id AS "userId",
      brand,
      model,
      year,
      displacement_cc AS "displacementCc",
      odometer_km AS "odometerKm",
      service_interval_km AS "serviceIntervalKm",
      next_service_km AS "nextServiceKm",
      fuel_tank_l AS "fuelTankL",
      consumption_kml AS "consumptionKml",
      plate,
      notes,
      is_primary AS "isPrimary"
  `;
  // Keep user's display bike_model updated
  await sql`UPDATE users SET bike_model = ${`${input.brand} ${input.model} ${input.year}`} WHERE id = ${userId}`;
  return mapRow(rows[0] as unknown as DbRow);
}

export async function updateUserMotorcycle(
  userId: string,
  motoId: string,
  patch: Partial<{
    odometerKm: number;
    nextServiceKm: number;
    plate: string | null;
    notes: string | null;
    isPrimary: boolean;
  }>
): Promise<UserMotorcycle | null> {
  const sql = getDb();
  if (patch.isPrimary) {
    await sql`UPDATE user_motorcycles SET is_primary = false WHERE user_id = ${userId}`;
  }
  const rows = await sql`
    UPDATE user_motorcycles
    SET
      odometer_km = COALESCE(${patch.odometerKm ?? null}, odometer_km),
      next_service_km = COALESCE(${patch.nextServiceKm ?? null}, next_service_km),
      plate = COALESCE(${patch.plate !== undefined ? patch.plate : null}, plate),
      notes = COALESCE(${patch.notes !== undefined ? patch.notes : null}, notes),
      is_primary = COALESCE(${patch.isPrimary ?? null}, is_primary),
      updated_at = now()
    WHERE id = ${motoId} AND user_id = ${userId}
    RETURNING
      id,
      user_id AS "userId",
      brand,
      model,
      year,
      displacement_cc AS "displacementCc",
      odometer_km AS "odometerKm",
      service_interval_km AS "serviceIntervalKm",
      next_service_km AS "nextServiceKm",
      fuel_tank_l AS "fuelTankL",
      consumption_kml AS "consumptionKml",
      plate,
      notes,
      is_primary AS "isPrimary"
  `;
  return rows[0] ? mapRow(rows[0] as unknown as DbRow) : null;
}

export async function deleteUserMotorcycle(userId: string, motoId: string): Promise<boolean> {
  const rows = await getDb()`
    DELETE FROM user_motorcycles WHERE id = ${motoId} AND user_id = ${userId} RETURNING id
  `;
  return rows.length > 0;
}
