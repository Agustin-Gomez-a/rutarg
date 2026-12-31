-- RUTARG · PostgreSQL schema for Neon
-- Run this file in the Neon SQL Editor before npm run db:seed.

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  name TEXT NOT NULL,
  bike_model TEXT,
  city TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS users_city_idx ON users (city);

CREATE TABLE IF NOT EXISTS rides (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  province TEXT NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  distance_km INTEGER NOT NULL CHECK (distance_km > 0),
  meeting_point TEXT NOT NULL,
  organizer_name TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  difficulty TEXT NOT NULL DEFAULT 'Intermedia',
  capacity INTEGER CHECK (capacity IS NULL OR capacity > 0),
  organizer_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rides_province_date_idx ON rides (province, date);
CREATE INDEX IF NOT EXISTS rides_date_idx ON rides (date);

CREATE TABLE IF NOT EXISTS ride_participants (
  id TEXT PRIMARY KEY,
  ride_id TEXT NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (ride_id, user_id)
);

CREATE INDEX IF NOT EXISTS ride_participants_user_created_idx ON ride_participants (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS live_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  share_token TEXT NOT NULL UNIQUE,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  ended_at TIMESTAMPTZ,
  last_latitude DOUBLE PRECISION,
  last_longitude DOUBLE PRECISION,
  accuracy_m DOUBLE PRECISION,
  last_location_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX IF NOT EXISTS live_sessions_one_active_per_user_idx ON live_sessions (user_id) WHERE ended_at IS NULL;

CREATE TABLE IF NOT EXISTS live_points (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL REFERENCES live_sessions(id) ON DELETE CASCADE,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  accuracy_m DOUBLE PRECISION,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS live_points_session_recorded_idx ON live_points (session_id, recorded_at);

-- ViajAR · Rutas destacadas / Hoja de ruta
CREATE TABLE IF NOT EXISTS rutas (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  titulo TEXT NOT NULL,
  provincia TEXT NOT NULL,
  region TEXT NOT NULL CHECK (region IN ('NOA', 'Cuyo', 'Centro', 'Patagonia', 'Litoral')),
  km INTEGER NOT NULL CHECK (km > 0),
  tipo_piso TEXT NOT NULL CHECK (tipo_piso IN ('Asfalto', 'Ripio', 'Mixto')),
  nota_piso TEXT,
  mejor_epoca TEXT NOT NULL,
  estaciones_clave JSONB NOT NULL DEFAULT '[]'::jsonb,
  senal_celular TEXT NOT NULL CHECK (senal_celular IN ('Buena', 'Intermitente', 'Sin señal en tramos')),
  dificultad TEXT NOT NULL CHECK (dificultad IN ('Fácil', 'Intermedia', 'Exigente')),
  punto_encuentro_sugerido TEXT NOT NULL,
  descripcion_editorial TEXT NOT NULL,
  imagen_portada TEXT NOT NULL,
  origen_coordenadas JSONB,
  destino_coordenadas JSONB,
  estado TEXT NOT NULL DEFAULT 'publicada' CHECK (estado IN ('publicada', 'pendiente')),
  created_by_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS rutas_region_idx ON rutas (region);
CREATE INDEX IF NOT EXISTS rutas_provincia_idx ON rutas (provincia);
CREATE INDEX IF NOT EXISTS rutas_estado_idx ON rutas (estado);

-- ViajAR · Motos registradas por usuario (Mi Garage + Odómetro + Mantenimiento)
CREATE TABLE IF NOT EXISTS user_motorcycles (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  brand TEXT NOT NULL,
  model TEXT NOT NULL,
  year INTEGER NOT NULL CHECK (year >= 1950 AND year <= 2030),
  displacement_cc INTEGER,
  odometer_km NUMERIC(10,1) NOT NULL DEFAULT 0 CHECK (odometer_km >= 0),
  service_interval_km INTEGER NOT NULL DEFAULT 4000,
  next_service_km INTEGER NOT NULL DEFAULT 4000,
  fuel_tank_l NUMERIC(5,2),
  consumption_kml NUMERIC(5,2),
  plate TEXT,
  notes TEXT,
  is_primary BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS user_motorcycles_user_idx ON user_motorcycles (user_id, created_at DESC);
