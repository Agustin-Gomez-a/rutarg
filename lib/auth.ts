import "server-only";

import bcrypt from "bcryptjs";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { getDb } from "@/lib/db";
import type { Ride } from "@/lib/demo-data";

const COOKIE_NAME = "rutarg_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7;
const DEMO_PASSWORD = "rutarg2026";

export type PublicUser = {
  id: string;
  username: string;
  name: string;
  bikeModel: string | null;
  city: string;
};

type LocalUser = PublicUser & { passwordHash: string };
type LocalState = { users?: Map<string, LocalUser>; ready?: Promise<void>; participants?: Set<string>; rides?: Map<string, Ride> };
const localState = globalThis as typeof globalThis & { rutargAuth?: LocalState };
const state = (localState.rutargAuth ??= {});

async function localUsers() {
  if (!state.ready) {
    state.users = new Map();
    state.ready = (async () => {
      const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
      const demo: LocalUser[] = [
        { id: "demo-rodar-sur", username: "rodar.sur", name: "Lucía Fernández", bikeModel: "Royal Enfield Himalayan 450", city: "Mendoza", passwordHash },
        { id: "demo-andres-mza", username: "andres.mza", name: "Andrés Quiroga", bikeModel: "Honda CB 500X", city: "Godoy Cruz", passwordHash },
      ];
      for (const user of demo) state.users?.set(user.id, user);
    })();
  }
  await state.ready;
  return state.users!;
}

function sessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  if (process.env.NODE_ENV === "production") throw new Error("SESSION_SECRET es obligatoria en producción.");
  return "rutarg-local-development-session-secret-change-before-deploy";
}

function signature(payload: string) {
  return createHmac("sha256", sessionSecret()).update(payload).digest("base64url");
}

export function createSessionToken(userId: string) {
  const payload = `${userId}:${Math.floor(Date.now() / 1000) + SESSION_SECONDS}`;
  return `${payload}.${signature(payload)}`;
}

function verifySessionToken(token?: string) {
  if (!token) return null;
  const separator = token.lastIndexOf(".");
  if (separator < 1) return null;
  const payload = token.slice(0, separator);
  const supplied = Buffer.from(token.slice(separator + 1));
  const expected = Buffer.from(signature(payload));
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) return null;
  const split = payload.lastIndexOf(":");
  const userId = payload.slice(0, split);
  const expiresAt = Number(payload.slice(split + 1));
  if (split < 1 || !Number.isFinite(expiresAt) || expiresAt <= Math.floor(Date.now() / 1000)) return null;
  return userId;
}

export const sessionCookie = {
  name: COOKIE_NAME,
  options: { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: SESSION_SECONDS },
};

type DatabaseUser = PublicUser & { passwordHash: string };

export async function authenticate(username: string, password: string): Promise<PublicUser | null> {
  const normalized = username.trim().toLowerCase();
  if (process.env.DATABASE_URL) {
    const rows = await getDb()`
      SELECT id, username, password_hash AS "passwordHash", name, bike_model AS "bikeModel", city
      FROM users WHERE username = ${normalized} LIMIT 1
    `;
    const user = rows[0] as unknown as DatabaseUser | undefined;
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) return null;
    const { passwordHash: _passwordHash, ...publicUser } = user;
    return publicUser;
  }
  if (process.env.NODE_ENV === "production") throw new Error("La autenticación requiere DATABASE_URL en producción.");
  const users = await localUsers();
  const user = [...users.values()].find((candidate) => candidate.username === normalized);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) return null;
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

export async function registerUser(input: { username: string; password: string; name: string; city: string; bikeModel?: string }): Promise<PublicUser> {
  const username = input.username.trim().toLowerCase();
  const name = input.name.trim();
  const city = input.city.trim();
  const bikeModel = input.bikeModel?.trim() || null;
  if (!/^[a-z0-9._]{3,24}$/.test(username)) throw new Error("Usá entre 3 y 24 caracteres: letras, números, punto o guion bajo.");
  if (name.length < 2 || name.length > 80) throw new Error("Ingresá tu nombre (máximo 80 caracteres).");
  if (city.length < 2 || city.length > 80) throw new Error("Ingresá tu ciudad.");
  if (input.password.length < 8 || input.password.length > 100) throw new Error("La contraseña debe tener entre 8 y 100 caracteres.");
  const passwordHash = await bcrypt.hash(input.password, 12);

  if (process.env.DATABASE_URL) {
    try {
      const rows = await getDb()`
        INSERT INTO users (id, username, password_hash, name, bike_model, city)
        VALUES (${randomUUID()}, ${username}, ${passwordHash}, ${name}, ${bikeModel}, ${city})
        RETURNING id, username, name, bike_model AS "bikeModel", city
      `;
      const user = rows[0] as unknown as PublicUser | undefined;
      if (!user) throw new Error("No pudimos crear la cuenta.");
      return user;
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") throw new Error("Ese nombre de usuario ya está en uso.");
      throw error;
    }
  }
  if (process.env.NODE_ENV === "production") throw new Error("El registro requiere DATABASE_URL en producción.");
  const users = await localUsers();
  if ([...users.values()].some((candidate) => candidate.username === username)) throw new Error("Ese nombre de usuario ya está en uso.");
  const user: LocalUser = { id: `local-${randomUUID()}`, username, passwordHash, name, city, bikeModel };
  users.set(user.id, user);
  return { id: user.id, username, name, city, bikeModel };
}

export async function findOrCreateGoogleUser(input: { sub: string; email: string; name: string }): Promise<PublicUser> {
  const userId = `google-${input.sub}`;
  const baseUsername = input.email
    .split("@")[0]
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .slice(0, 18) || "rider";
  const name = input.name.trim().slice(0, 80) || baseUsername;

  if (process.env.DATABASE_URL) {
    const sql = getDb();
    const existing = await sql`SELECT id, username, name, bike_model AS "bikeModel", city FROM users WHERE id = ${userId} LIMIT 1`;
    if (existing[0]) return existing[0] as unknown as PublicUser;

    const passwordHash = await bcrypt.hash(randomUUID(), 10);
    let candidateUsername = baseUsername.length >= 3 ? baseUsername : `${baseUsername}123`;
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const rows = await sql`
          INSERT INTO users (id, username, password_hash, name, bike_model, city)
          VALUES (${userId}, ${candidateUsername}, ${passwordHash}, ${name}, ${null}, ${"Argentina"})
          RETURNING id, username, name, bike_model AS "bikeModel", city
        `;
        if (rows[0]) return rows[0] as unknown as PublicUser;
      } catch (error) {
        if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
          candidateUsername = `${baseUsername.slice(0, 18)}.${Math.floor(100 + Math.random() * 900)}`;
          continue;
        }
        throw error;
      }
    }
    throw new Error("No pudimos crear la cuenta con Google.");
  }

  if (process.env.NODE_ENV === "production") throw new Error("La autenticación requiere DATABASE_URL en producción.");
  const users = await localUsers();
  const existing = users.get(userId);
  if (existing) {
    const { passwordHash: _passwordHash, ...publicUser } = existing;
    return publicUser;
  }
  const passwordHash = await bcrypt.hash(randomUUID(), 10);
  const user: LocalUser = { id: userId, username: baseUsername, passwordHash, name, city: "Argentina", bikeModel: null };
  users.set(user.id, user);
  return { id: user.id, username: user.username, name: user.name, city: user.city, bikeModel: user.bikeModel };
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const jar = await cookies();
  const userId = verifySessionToken(jar.get(COOKIE_NAME)?.value);
  if (!userId) return null;
  if (process.env.DATABASE_URL) {
    const rows = await getDb()`SELECT id, username, name, bike_model AS "bikeModel", city FROM users WHERE id = ${userId} LIMIT 1`;
    return (rows[0] as unknown as PublicUser | undefined) ?? null;
  }
  if (process.env.NODE_ENV === "production") return null;
  const user = (await localUsers()).get(userId);
  if (!user) return null;
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
}

export async function joinRide(rideId: string, userId: string) {
  if (process.env.DATABASE_URL) {
    const sql = getDb();
    const rideRows = await sql`SELECT id, capacity FROM rides WHERE id = ${rideId} LIMIT 1`;
    if (rideRows.length === 0) return { joined: false, missing: true, alreadyJoined: false, full: false };
    const existing = await sql`SELECT id FROM ride_participants WHERE ride_id = ${rideId} AND user_id = ${userId} LIMIT 1`;
    if (existing.length) return { joined: true, missing: false, alreadyJoined: true, full: false };
    const capacity = rideRows[0].capacity == null ? null : Number(rideRows[0].capacity);
    if (capacity !== null) {
      const countRows = await sql`SELECT count(*)::int AS total FROM ride_participants WHERE ride_id = ${rideId}`;
      if (Number(countRows[0].total) >= capacity) return { joined: false, missing: false, alreadyJoined: false, full: true };
    }
    const inserted = await sql`
      INSERT INTO ride_participants (id, ride_id, user_id)
      VALUES (${randomUUID()}, ${rideId}, ${userId})
      ON CONFLICT (ride_id, user_id) DO NOTHING
      RETURNING id
    `;
    return { joined: inserted.length > 0, missing: false, alreadyJoined: false, full: inserted.length === 0 };
  }
  if (process.env.NODE_ENV === "production") throw new Error("Las inscripciones requieren DATABASE_URL en producción.");
  const { getRide } = await import("@/lib/demo-data");
  const ride = state.rides?.get(rideId) ?? getRide(rideId);
  if (!ride) return { joined: false, missing: true, alreadyJoined: false, full: false };
  state.participants ??= new Set<string>();
  const key = `${rideId}:${userId}`;
  const alreadyJoined = state.participants.has(key);
  if (alreadyJoined) return { joined: true, missing: false, alreadyJoined: true, full: false };
  const count = [...state.participants].filter((entry) => entry.startsWith(`${rideId}:`)).length;
  if (ride.capacity && count >= ride.capacity) return { joined: false, missing: false, alreadyJoined: false, full: true };
  state.participants.add(key);
  return { joined: true, missing: false, alreadyJoined: false, full: false };
}

export function getLocalJoinedRideIds(userId: string) {
  return [...(state.participants ?? [])].filter((entry) => entry.endsWith(`:${userId}`)).map((entry) => entry.slice(0, entry.lastIndexOf(":")));
}

export function getLocalRides() {
  return [...(state.rides?.values() ?? [])];
}

export function getLocalRide(id: string) {
  return state.rides?.get(id) ?? null;
}

export function saveLocalRide(ride: Ride) {
  state.rides ??= new Map<string, Ride>();
  state.rides.set(ride.id, ride);
}
