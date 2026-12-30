import "server-only";

import { randomUUID } from "node:crypto";
import { getDb } from "@/lib/db";
import type { PublicUser } from "@/lib/auth";
import type { LivePoint, LiveSessionView } from "@/lib/live-types";

type LocalLive = LiveSessionView & { userId: string; points: LivePoint[] };
const liveGlobal = globalThis as typeof globalThis & { rutargLive?: Map<string, LocalLive> };
const localSessions = (liveGlobal.rutargLive ??= new Map());

type SessionRow = {
  id: string;
  title: string;
  shareToken: string;
  riderName: string;
  bikeModel: string | null;
  startedAt: string | Date;
  endedAt: string | Date | null;
  latitude: number | string | null;
  longitude: number | string | null;
  accuracyM: number | string | null;
  lastLocationAt: string | Date | null;
};

function iso(value: string | Date | null) {
  return value == null ? null : new Date(value).toISOString();
}

function mapSession(row: SessionRow): LiveSessionView {
  const active = row.endedAt == null;
  return {
    id: row.id, title: row.title, shareToken: row.shareToken, riderName: row.riderName,
    bikeModel: row.bikeModel, startedAt: iso(row.startedAt)!, endedAt: iso(row.endedAt), active,
    latitude: active && row.latitude != null ? Number(row.latitude) : null,
    longitude: active && row.longitude != null ? Number(row.longitude) : null,
    accuracyM: active && row.accuracyM != null ? Number(row.accuracyM) : null,
    lastLocationAt: active ? iso(row.lastLocationAt) : null,
  };
}

async function expireStaleSessions() {
  const cutoff = Date.now() - 30 * 60 * 1000;
  if (process.env.DATABASE_URL) {
    const rows = await getDb()`
      UPDATE live_sessions SET ended_at = now(), last_latitude = NULL, last_longitude = NULL, accuracy_m = NULL, last_location_at = NULL
      WHERE ended_at IS NULL AND COALESCE(last_location_at, started_at) < now() - INTERVAL '30 minutes'
      RETURNING id
    `;
    for (const row of rows) await getDb()`DELETE FROM live_points WHERE session_id = ${String(row.id)}`;
    return;
  }
  for (const session of localSessions.values()) {
    const reference = session.lastLocationAt ?? session.startedAt;
    if (session.active && new Date(reference).getTime() < cutoff) {
      session.active = false;
      session.endedAt = new Date().toISOString();
      session.latitude = null;
      session.longitude = null;
      session.accuracyM = null;
      session.lastLocationAt = null;
      session.points = [];
    }
  }
}

export async function startLiveSession(user: PublicUser, titleInput?: string): Promise<LiveSessionView> {
  const title = titleInput?.trim().slice(0, 80) || `Rodada de ${user.name.split(" ")[0]}`;
  await expireStaleSessions();
  if (process.env.DATABASE_URL) {
    const sql = getDb();
    const existing = await sql`
      SELECT s.id, s.title, s.share_token AS "shareToken", u.name AS "riderName", u.bike_model AS "bikeModel",
        s.started_at AS "startedAt", s.ended_at AS "endedAt", s.last_latitude AS latitude,
        s.last_longitude AS longitude, s.accuracy_m AS "accuracyM", s.last_location_at AS "lastLocationAt"
      FROM live_sessions s JOIN users u ON u.id = s.user_id
      WHERE s.user_id = ${user.id} AND s.ended_at IS NULL LIMIT 1
    `;
    if (existing.length) return mapSession(existing[0] as unknown as SessionRow);
    const id = randomUUID();
    const shareToken = randomUUID();
    try {
      const rows = await sql`
        INSERT INTO live_sessions (id, user_id, title, share_token)
        VALUES (${id}, ${user.id}, ${title}, ${shareToken})
        RETURNING id, title, share_token AS "shareToken", started_at AS "startedAt", ended_at AS "endedAt",
          last_latitude AS latitude, last_longitude AS longitude, accuracy_m AS "accuracyM", last_location_at AS "lastLocationAt"
      `;
      return mapSession({ ...(rows[0] as unknown as Omit<SessionRow, "riderName" | "bikeModel">), riderName: user.name, bikeModel: user.bikeModel });
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
        const raced = await sql`
          SELECT s.id, s.title, s.share_token AS "shareToken", u.name AS "riderName", u.bike_model AS "bikeModel",
            s.started_at AS "startedAt", s.ended_at AS "endedAt", s.last_latitude AS latitude,
            s.last_longitude AS longitude, s.accuracy_m AS "accuracyM", s.last_location_at AS "lastLocationAt"
          FROM live_sessions s JOIN users u ON u.id = s.user_id
          WHERE s.user_id = ${user.id} AND s.ended_at IS NULL LIMIT 1
        `;
        if (raced.length) return mapSession(raced[0] as unknown as SessionRow);
      }
      throw error;
    }
  }
  if (process.env.NODE_ENV === "production") throw new Error("La ubicación en vivo requiere DATABASE_URL en producción.");
  const current = [...localSessions.values()].find((session) => session.userId === user.id && session.active);
  if (current) {
    const { userId: _userId, points: _points, ...view } = current;
    return view;
  }
  const session: LocalLive = {
    id: randomUUID(), title, shareToken: randomUUID(), riderName: user.name, bikeModel: user.bikeModel,
    startedAt: new Date().toISOString(), endedAt: null, active: true, latitude: null, longitude: null,
    accuracyM: null, lastLocationAt: null, userId: user.id, points: [],
  };
  localSessions.set(session.id, session);
  const { userId: _userId, points: _points, ...view } = session;
  return view;
}

export async function getMyActiveSession(userId: string): Promise<LiveSessionView | null> {
  await expireStaleSessions();
  if (process.env.DATABASE_URL) {
    const rows = await getDb()`
      SELECT s.id, s.title, s.share_token AS "shareToken", u.name AS "riderName", u.bike_model AS "bikeModel",
        s.started_at AS "startedAt", s.ended_at AS "endedAt", s.last_latitude AS latitude,
        s.last_longitude AS longitude, s.accuracy_m AS "accuracyM", s.last_location_at AS "lastLocationAt"
      FROM live_sessions s JOIN users u ON u.id = s.user_id
      WHERE s.user_id = ${userId} AND s.ended_at IS NULL LIMIT 1
    `;
    return rows.length ? mapSession(rows[0] as unknown as SessionRow) : null;
  }
  const session = [...localSessions.values()].find((item) => item.userId === userId && item.active);
  if (!session) return null;
  const { userId: _userId, points: _points, ...view } = session;
  return view;
}

export async function recordLiveLocation(input: { sessionId: string; userId: string; latitude: number; longitude: number; accuracyM: number | null }) {
  const { sessionId, userId, latitude, longitude, accuracyM } = input;
  if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180 || (accuracyM !== null && (!Number.isFinite(accuracyM) || accuracyM < 0 || accuracyM > 10000))) {
    throw new Error("La ubicación recibida no es válida.");
  }
  if (process.env.DATABASE_URL) {
    const rows = await getDb()`
      WITH updated AS (
        UPDATE live_sessions SET last_latitude = ${latitude}, last_longitude = ${longitude},
          accuracy_m = ${accuracyM}, last_location_at = now()
        WHERE id = ${sessionId} AND user_id = ${userId} AND ended_at IS NULL
        RETURNING id
      )
      INSERT INTO live_points (id, session_id, latitude, longitude, accuracy_m)
      SELECT ${randomUUID()}, id, ${latitude}, ${longitude}, ${accuracyM} FROM updated
      RETURNING session_id
    `;
    return rows.length > 0;
  }
  if (process.env.NODE_ENV === "production") throw new Error("La ubicación en vivo requiere DATABASE_URL en producción.");
  const session = localSessions.get(sessionId);
  if (!session || session.userId !== userId || !session.active) return false;
  const recordedAt = new Date().toISOString();
  session.latitude = latitude;
  session.longitude = longitude;
  session.accuracyM = accuracyM;
  session.lastLocationAt = recordedAt;
  session.points.push({ latitude, longitude, accuracyM, recordedAt });
  if (session.points.length > 80) session.points.shift();
  return true;
}

export async function stopLiveSession(sessionId: string, userId: string) {
  if (process.env.DATABASE_URL) {
    const sql = getDb();
    const rows = await sql`
      UPDATE live_sessions SET ended_at = now(), last_latitude = NULL, last_longitude = NULL, accuracy_m = NULL, last_location_at = NULL
      WHERE id = ${sessionId} AND user_id = ${userId} AND ended_at IS NULL RETURNING id
    `;
    if (!rows.length) return false;
    await sql`DELETE FROM live_points WHERE session_id = ${sessionId}`;
    return true;
  }
  if (process.env.NODE_ENV === "production") throw new Error("La ubicación en vivo requiere DATABASE_URL en producción.");
  const session = localSessions.get(sessionId);
  if (!session || session.userId !== userId || !session.active) return false;
  session.endedAt = new Date().toISOString();
  session.active = false;
  session.latitude = null;
  session.longitude = null;
  session.accuracyM = null;
  session.lastLocationAt = null;
  session.points = [];
  return true;
}

export async function getSharedLiveSession(shareToken: string): Promise<LiveSessionView | null> {
  await expireStaleSessions();
  if (process.env.DATABASE_URL) {
    const sql = getDb();
    const rows = await sql`
      SELECT s.id, s.title, s.share_token AS "shareToken", u.name AS "riderName", u.bike_model AS "bikeModel",
        s.started_at AS "startedAt", s.ended_at AS "endedAt", s.last_latitude AS latitude,
        s.last_longitude AS longitude, s.accuracy_m AS "accuracyM", s.last_location_at AS "lastLocationAt"
      FROM live_sessions s JOIN users u ON u.id = s.user_id WHERE s.share_token = ${shareToken} LIMIT 1
    `;
    if (!rows.length) return null;
    const view = mapSession(rows[0] as unknown as SessionRow);
    if (view.active) {
      const points = await sql`SELECT latitude, longitude, accuracy_m AS "accuracyM", recorded_at AS "recordedAt" FROM live_points WHERE session_id = ${view.id} ORDER BY recorded_at DESC LIMIT 60`;
      view.points = (points as unknown as Array<{ latitude: number; longitude: number; accuracyM: number | null; recordedAt: string | Date }>).reverse().map((point) => ({ ...point, recordedAt: iso(point.recordedAt)! }));
    }
    return view;
  }
  if (process.env.NODE_ENV === "production") return null;
  const session = [...localSessions.values()].find((item) => item.shareToken === shareToken);
  if (!session) return null;
  const { userId: _userId, ...view } = session;
  return { ...view, points: session.active ? [...session.points] : [] };
}
