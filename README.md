# ViajAR — La ruta se disfruta en compañía

Plataforma web editorial para la comunidad motera argentina: descubrí rutas icónicas por región, organizá y sumate a salidas abiertas, medí tus kilómetros con un tablero TFT a 60fps, controlá el mantenimiento y consumo de tu moto y compartí tu ubicación en vivo con tu gente cuando salís a rodar solo.

**Producción:** [https://viajarr.netlify.app](https://viajarr.netlify.app)

---

## Funcionalidades principales

### 1. Inicio editorial (`/`)
- **Pantalla de carga creativa (5s)** con dial de tacómetro SVG animado, brújula giratoria, ruta sinuosa `RN 40` y estados dinámicos de sistema.
- **Hero con Scratch Reveal**: pasá el mouse o el dedo sobre la vista previa del mapa para revelar con máscara difuminada las fotos de *Potrerillos*, *Cafayate* y *Sierra de la Ventana* (selector `01 / 02 / 03`).
- **Marquee cinético** de rutas icónicas de Argentina.
- **Próximas salidas (`01`)**: tarjetas con crossfade suave al pasar el cursor mostrando la fotografía de cada ruta.
- **Comunidad (`02`)**, **Checklist interactivo de seguridad vial (`03`)** y **Preguntas frecuentes (`05`)**.
- **Modo Solo (`04`)**: tarjeta interactiva *glassmorphism* con vista previa desde casa y pin GPS pulsante.

### 2. Hoja de Ruta (`/rutas`)
- **11 rutas curadas** divididas en **5 regiones**: *NOA* (Tucumán, Salta, Jujuy, Catamarca), *Cuyo* (Mendoza, La Rioja), *Centro* (Córdoba, Buenos Aires), *Patagonia* (Neuquén) y *Litoral* (Misiones).
- Filtros interactivos por **Región**, **Provincia** (dinámico), **Dificultad** (`Fácil`, `Intermedia`, `Exigente`) y **buscador** por nombre o localidad.
- Fichas editoriales con: kilómetros, tipo de piso (+ nota de estado), mejor época, señal celular, estaciones de servicio clave desplegables y enlace directo **`Ver origen → destino en Google Maps`**.
- **Proponer y personalizar rutas**: modal para crear una ruta nueva (`estado: "pendiente"`) o guardar tu propia versión modificada de una ruta existente en NeonDB.
- **Integración con salidas**: el botón *“Armar salida en esta ruta →”* precarga `/salidas/nueva?ruta=<slug>` con título, provincia, km, dificultad, punto de encuentro, descripción y enlace a Google Maps (con opción de limpiar).

### 3. Salidas comunitarias (`/salidas`, `/salidas/[id]`, `/salidas/nueva`)
- Listado con búsqueda y filtros por provincia.
- Ficha de salida con inscripción en un clic y **widget de clima y viento en vivo** (temperatura, viento, ráfagas y probabilidad de lluvia vía Open-Meteo).
- Formulario para publicar nuevas salidas conectado a NeonDB.

### 4. Odómetro / Tablero TFT (`/odometro`)
- **5 estilos de tablero**: `KTM TFT`, `CFMOTO TFT`, `Ducati Track`, `BMW Pure Ride` y `Royal Enfield`.
- Aguja, arco luminoso y velocímetro interpolados continuamente a **60fps** (`requestAnimationFrame`).
- **GPS en vivo**, **modo simulador**, **Odómetro (ODO)**, **Trip 1 / Trip 2** con reset, marcha estimada, velocidad máxima/promedio y alerta de próximo service.
- **Pantalla completa real** (+ fallback para iOS) optimizada para celular en **vertical y horizontal (landscape)**.

### 5. Mantenimiento, Limpieza, Papeles y Nafta (`/mantenimiento`)
- Funciona en **modo vista previa (datos demo)** sin iniciar sesión, y se sincroniza con las **motos reales del usuario** al iniciar sesión.
- **5 pestañas**:
  1. **Plan por km**: barras de vida útil para cadena, tensión, aceite, frenos, filtro de aire y refrigerante, con botón *“Ya lo hice hoy”*.
  2. **Bitácora e historial**: registro de trabajos, talleres y costos en ARS con total invertido.
  3. **Guía de limpieza**: checklist interactivo por zona (*transmisión*, *carenado*, *frenos*, *casco*) con recomendaciones de qué evitar.
  4. **Papeles y VTV**: alertas de vencimiento para seguro, VTV/RTO, licencia y patente.
  5. **Calculadora inteligente de nafta**: estima `km/L`, litros necesarios, autonomía segura (80%), paradas y costo total/por moto según **cilindrada (cc)**, **año**, **cantidad de cilindros**, **tanque** y **precio de nafta**. Permite alternar entre **`Usar mi moto`** y **`Cálculo manual`**.

### 6. Mi Garage en la nube (`/mi-garage`)
- Registro de **múltiples motos por usuario** en PostgreSQL / NeonDB.
- **Catálogo integrado** con más de **100 modelos** populares en Argentina: KTM, CFMOTO, Honda, Yamaha, Royal Enfield, BMW, Ducati, Kawasaki, Suzuki, Benelli, Bajaj, Voge, Corven, Hero, **Motomel, Keller, Gilera, Zanella, Guerrero, Mondial, Brava, Siam y RVM** (desde 110cc hasta 1300cc).
- Edición rápida de odómetro y sincronización directa con `/odometro` y `/mantenimiento`.

### 7. Modo Solo en vivo (`/mi-garage/rodar` y `/rodando/[token]`)
- Compartí un enlace privado con tu ubicación GPS en tiempo real (actualización cada 15s).
- Vos decidís cuándo iniciar y detener; al finalizar la rodada se borran las coordenadas registradas.

### 8. Autenticación
- **Usuario y contraseña** (`bcryptjs` + cookie firmada HMAC-SHA256 `httpOnly`).
- **Inicio de sesión con Google (OAuth 2.0)** con detección dinámica del dominio real (`viajarr.netlify.app` o `localhost:3000`).

---

## Stack tecnológico

- **Framework:** Next.js 16 (App Router + Turbopack) · React 19 · TypeScript
- **Estilos:** CSS modular global (`app/globals.css`) + Tailwind CSS v4 · `Instrument Serif`, `Plus Jakarta Sans`, `JetBrains Mono`
- **Base de datos:** PostgreSQL serverless en **Neon** (`@neondatabase/serverless`)
- **APIs externas gratuitas:**
  - **Open-Meteo** — clima, viento y ráfagas en cada salida
  - **Georef (Argentina.gob.ar)** — normalización de provincias
  - **OSRM** — distancias reales entre coordenadas
  - **Overpass / OpenStreetMap** — estaciones de servicio y tipo de piso
  - **Google Maps Directions URL** — vista directa de origen → destino
  - **Google OAuth 2.0** — inicio de sesión social
- **Deploy:** Netlify (`@netlify/plugin-nextjs`)

---

## Estructura principal

```text
app/
├── api/
│   ├── auth/          # login, signup, logout, me, google, google/callback
│   ├── live/          # sesiones GPS de Modo Solo
│   ├── motos/         # CRUD de motos por usuario
│   ├── rides/         # salidas e inscripciones
│   └── rutas/         # listado y creación/personalización de rutas
├── ingresar/          # login / registro + Google OAuth
├── mantenimiento/     # hub de mantenimiento, limpieza, papeles y nafta
├── mi-garage/         # garage multi-moto + Modo Solo
├── odometro/          # tablero TFT 60fps
├── rodando/[token]/   # vista compartida en vivo
├── rutas/             # catálogo editorial de rutas destacadas
└── salidas/           # listado, detalle con clima y nueva salida (?ruta=)
components/            # componentes UI reutilizables
data/
├── motos-catalog.ts   # catálogo de motos de Argentina
└── rutas.ts           # seed de 11 rutas + helpers de Google Maps
lib/                   # auth, db, motos, rides, rutas-db, live
scripts/
├── seed.ts            # seed de usuarios demo y salidas
├── seed-rutas.ts      # seed de las 11 rutas en NeonDB
└── importar-rutas-api.ts  # importador Georef + OSRM + Overpass
schema.sql             # esquema completo PostgreSQL
```

---

## Instalación y uso local

1. **Clonar e instalar dependencias**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno**
   Creá `.env.local` tomando como base `.env.example`:
   ```env
   DATABASE_URL="postgresql://USER:PASSWORD@ep-tu-endpoint-pooler.region.aws.neon.tech/neondb?sslmode=require"
   SESSION_SECRET="un-secreto-largo-y-aleatorio"
   GOOGLE_CLIENT_ID="tu-client-id.apps.googleusercontent.com"
   GOOGLE_CLIENT_SECRET="tu-client-secret"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

3. **Aplicar esquema y cargar seeds en NeonDB**
   Ejecutá `schema.sql` en el SQL Editor de Neon (o por script) y luego corré:
   ```bash
   npx tsx --env-file=.env.local scripts/seed.ts
   npx tsx --env-file=.env.local scripts/seed-rutas.ts
   ```
   > **Cuentas demo:** `rodar.sur` y `andres.mza` · contraseña: `rutarg2026`.

4. **Importar nuevas rutas desde JSON usando APIs gratuitas (opcional)**
   ```bash
   npx tsx --env-file=.env.local scripts/importar-rutas-api.ts mis-rutas.json
   ```

5. **Levantar en desarrollo**
   ```bash
   npm run dev
   ```
   Abrí [http://localhost:3000](http://localhost:3000).

6. **Compilar para producción**
   ```bash
   npm run build
   npm run start
   ```

---

## Configuración de Google OAuth y Deploy en Netlify

1. En **Google Auth Platform → Clientes → tu cliente web**:
   - **Orígenes autorizados de JavaScript:**
     - `https://viajarr.netlify.app`
     - `http://localhost:3000`
   - **URIs de redireccionamiento autorizados:**
     - `https://viajarr.netlify.app/api/auth/google/callback`
     - `http://localhost:3000/api/auth/google/callback`
2. En **Netlify → Site configuration → Environment variables**, cargá las 5 variables (`DATABASE_URL`, `SESSION_SECRET`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` y `NEXT_PUBLIC_APP_URL=https://viajarr.netlify.app`).
3. Ejecutá **Deploys → Trigger deploy → Clear cache and deploy site** cada vez que cambies una variable de entorno.

> **Seguridad:** `.env.local` y `.env.production.local` están ignorados en `.gitignore`. Nunca subas credenciales reales al repositorio.

---

## Licencia

Proyecto desarrollado para la comunidad motera de Argentina.
