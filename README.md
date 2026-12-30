# RUTARG

Comunidad motera argentina: salidas abiertas, rutas y seguridad en un sitio editorial mobile-first. La app usa Next.js App Router, Prisma y PostgreSQL (Neon compatible).

## Empezar en modo demo

```bash
npm install
npm run dev
```

Abrí `http://localhost:3000` e ingresá con cualquiera de estas cuentas:

| Usuario | Contraseña |
| --- | --- |
| `rodar.sur` | `rutarg2026` |
| `andres.mza` | `rutarg2026` |

Sin `DATABASE_URL`, el inicio de sesión funciona en modo demo local. Las altas creadas en ese modo viven en memoria del proceso; para persistirlas configurá Neon.

## Conectar Neon

1. Copiá `.env.example` a `.env` y completá `DATABASE_URL` con la URL pooled de Neon (`sslmode=require`).
2. Abrí el SQL Editor de Neon, ejecutá el contenido de `schema.sql` y luego cargá las cuentas y salidas de prueba:

```bash
npm run db:seed
```

3. Definí un `SESSION_SECRET` largo y aleatorio antes de desplegar.

El seed crea dos cuentas de prueba y cuatro salidas de ejemplo. Con `DATABASE_URL` activo, altas, participantes, ubicación en vivo y autenticación se guardan en PostgreSQL. Las contraseñas se almacenan con bcrypt y las sesiones se firman en una cookie `HttpOnly`.

## Estructura

- `app/`: páginas y API routes del App Router.
- `components/`: navegación, formularios y componentes interactivos.
- `lib/`: autenticación, Prisma y datos de demo.
- `schema.sql`: tablas PostgreSQL `users`, `rides` y `ride_participants`, preparadas para Neon.

## Modo Solo y privacidad

El rider activa la ubicación en vivo de forma explícita desde **Mi garage → Modo Solo**. El navegador comparte la posición actualizada cada 15 segundos con quien reciba el enlace. La página de seguimiento debe permanecer abierta para enviar nuevos puntos. Al finalizar, el servidor borra las coordenadas y puntos de esa rodada; el enlace solo muestra que terminó. Si no llega una actualización durante 30 minutos, la rodada se cierra automáticamente. Compartí el enlace únicamente con personas de confianza.

RUTARG no despacha alertas SOS ni llama a servicios de emergencia. El checklist vial es una ayuda de preparación, no reemplaza asistencia profesional ni las normas de tránsito.

## Alcance de la demo

Las salidas iniciales son de muestra y no representan convocatorias confirmadas. En modo local, cuentas, inscripciones, salidas creadas y sesiones de ubicación viven en memoria; usá Neon para conservar esos datos entre reinicios.
