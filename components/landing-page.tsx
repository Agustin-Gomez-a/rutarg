import Link from "next/link";
import { Icon } from "@/components/icons";
import { RideCard } from "@/components/ride-card";
import { HeroScratchReveal } from "@/components/hero-scratch-reveal";
import { SafetyChecklist } from "@/components/safety-checklist";
import { MotionShell } from "@/components/motion-fx";
import type { Ride } from "@/lib/demo-data";

const MARQUEE_ITEMS = [
  { label: "POTRERILLOS · MZA", coord: "32° 59' S" },
  { label: "CAFAYATE · RN 68", coord: "26° 04' S" },
  { label: "SIERRA DE LA VENTANA", coord: "38° 08' S" },
  { label: "SIETE LAGOS · RN 40", coord: "40° 33' S" },
  { label: "CUESTA DE LIPÁN · JUJUY", coord: "4.170 MSNM" },
  { label: "ALTAS CUMBRES · CBA", coord: "31° 38' S" },
];

function RoutePreview() {
  return (
    <div className="route-preview" aria-label="Ilustración de una ruta entre montañas">
      <div className="route-preview-top">
        <span className="live-pill">
          <span className="status-dot active" />
          TRAZO DE EJEMPLO
        </span>
        <span className="map-label">MZA · 32° 59&apos; S</span>
      </div>
      <div className="topo topo-a" />
      <div className="topo topo-b" />
      <div className="topo topo-c" />
      <svg className="route-drawing" viewBox="0 0 560 360" role="img" aria-label="Trazo de ruta hacia Potrerillos">
        <path
          className="route-shadow"
          d="M-14 251 C 44 242, 63 188, 114 195 S 170 269, 218 244 S 264 165, 318 173 S 361 235, 412 195 S 483 102, 574 117"
        />
        <path
          className="route-dash"
          d="M-14 251 C 44 242, 63 188, 114 195 S 170 269, 218 244 S 264 165, 318 173 S 361 235, 412 195 S 483 102, 574 117"
        />
        <circle cx="114" cy="195" r="5.5" className="route-stop" />
        <circle cx="318" cy="173" r="5.5" className="route-stop" />
        <circle cx="479" cy="122" r="10" className="route-end" />
        <circle cx="479" cy="122" r="3.5" className="route-end-center" />
        <text x="52" y="161">LUJÁN</text>
        <text x="296" y="143">CACHEUTA</text>
        <text x="448" y="92">DESTINO</text>
      </svg>
      <div className="map-caption">
        <span className="map-caption-icon">
          <Icon name="route" size={18} />
        </span>
        <span>
          <strong>Camino a Potrerillos</strong>
          <small>Asfalto · curvas · montaña</small>
        </span>
        <span className="map-distance">
          124<span>KM</span>
        </span>
      </div>
      <div className="route-coordinates">
        <span>33° 00&apos; 11.3&quot; S</span>
        <span>CORDILLERA DE LOS ANDES</span>
      </div>
    </div>
  );
}

export function LandingPage({ rides }: { rides: Ride[] }) {
  return (
    <main className="landing-main">
      <MotionShell />

      {/* HERO */}
      <section className="hero-section shell">
        <div className="hero-ambient-glow" aria-hidden="true" />
        <div className="hero-copy">
          <div className="eyebrow hero-kicker hero-stagger-1">
            <span className="kicker-line" />
            Comunidad motera argentina · 2026
          </div>
          <h1 className="hero-stagger-2">
            La ruta se disfruta
            <br />
            más <em>en compañía.</em>
          </h1>
          <p className="hero-lede hero-stagger-3">
            Encontrá gente que comparte tus ganas de rodar. Salidas abiertas, caminos nuevos y una comunidad que te espera del otro lado del casco.
          </p>
          <div className="hero-actions hero-stagger-4">
            <Link className="button button-red button-shimmer" href="/salidas">
              Explorar salidas <Icon name="arrow" size={18} />
            </Link>
            <Link className="hero-secondary" href="/odometro">
              Probar Odómetro TFT <Icon name="arrowUp" size={15} />
            </Link>
          </div>
          <div className="hero-note hero-stagger-4">
            <span className="avatar-stack">
              <i>V</i>
              <i>M</i>
              <i>+</i>
            </span>
            <span>
              Una comunidad abierta, <strong>sin importar tu cilindrada.</strong>
            </span>
          </div>
        </div>

        <div className="hero-visual hero-stagger-3">
          <HeroScratchReveal>
            <RoutePreview />
          </HeroScratchReveal>
        </div>

        <a className="scroll-cue" href="#salidas">
          <span>DESCUBRÍ TU PRÓXIMA RUTA</span>
          <span className="scroll-line" />
        </a>
      </section>

      {/* KINETIC ROUTE MARQUEE */}
      <section className="manifesto-band" id="comunidad">
        <div className="shell manifesto-inner" data-reveal>
          <span className="eyebrow">ViajAR · Rodar nos une</span>
          <p>
            Hay caminos que se disfrutan más <em>cuando alguien te acompaña.</em>
          </p>
          <Link href="/salidas" className="manifesto-arrow" aria-label="Explorar salidas">
            <Icon name="arrowUp" size={21} />
          </Link>
        </div>
        <div className="route-marquee" aria-hidden="true">
          <div className="route-marquee-track">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span className="marquee-chip" key={`${item.label}-${idx}`}>
                <span className="marquee-dot" />
                <strong>{item.label}</strong>
                <small>{item.coord}</small>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 01 · PRÓXIMAS SALIDAS */}
      <section className="section-pad shell rides-section" id="salidas">
        <div className="section-heading" data-reveal>
          <div>
            <span className="eyebrow">
              <span className="section-number">01</span> Próximas salidas
            </span>
            <h2>
              Tu próximo plan
              <br />
              está <em>en el camino.</em>
            </h2>
          </div>
          <div className="section-heading-aside">
            <p>
              No hace falta conocer a nadie para empezar. Elegí una salida abierta, pasá el cursor para ver el paisaje y sumate a rodar.
            </p>
            <Link className="text-link text-link-wide" href="/salidas">
              Ver todas las salidas <Icon name="arrow" size={17} />
            </Link>
          </div>
        </div>
        <div className="ride-grid" data-reveal>
          {rides.slice(0, 3).map((ride, index) => (
            <RideCard key={ride.id} ride={ride} index={index} />
          ))}
        </div>
        <div className="rides-mobile-link">
          <Link className="button button-outline" href="/salidas">
            Ver todas las salidas <Icon name="arrow" size={17} />
          </Link>
        </div>
      </section>

      {/* 02 · COMUNIDAD */}
      <section className="community-section" id="nosotros">
        <div className="shell community-grid">
          <div className="community-art" data-reveal>
            <div className="community-art-grid" aria-hidden="true" />
            <div className="sun-orbit orbit-one" />
            <div className="sun-orbit orbit-two" />
            <div className="sun-orbit orbit-three" />
            <div className="community-logo-center">
              <img src="/images/viajar-logo.png" alt="ViajAR" className="community-logo-img" />
              <span className="community-logo-tag">COMUNIDAD · ARGENTINA</span>
            </div>
            <svg className="community-route-svg" viewBox="0 0 420 120" fill="none" aria-hidden="true">
              <path
                d="M10 95 C 90 95, 110 30, 200 50 S 310 95, 410 20"
                stroke="rgba(220,38,38,0.85)"
                strokeWidth="2.5"
                strokeDasharray="6 8"
                strokeLinecap="round"
                className="community-route-line"
              />
              <circle cx="200" cy="50" r="5" fill="#DC2626" />
              <circle cx="410" cy="20" r="6" fill="#FFFFFF" stroke="#DC2626" strokeWidth="2" />
            </svg>
            <div className="art-telemetry-chip top-left">
              <span className="status-dot active" />
              RN 40 · 5.194 KM
            </div>
            <div className="art-caption">
              <span className="eyebrow">MENDOZA · ARGENTINA</span>
              <span className="art-caption-line" />
            </div>
          </div>

          <div className="community-copy" data-reveal>
            <span className="eyebrow">
              <span className="section-number">02</span> Una comunidad, muchos caminos
            </span>
            <h2>
              La moto te lleva.
              <br />
              <em>La gente te trae.</em>
            </h2>
            <p>
              ViajAR nace de una idea sencilla: que encontrar con quién salir sea tan fácil como elegir el camino. Sin tener que pertenecer a un club. Sin dejar a nadie afuera.
            </p>
            <p className="community-quote">Cada viaje empieza con un “¿vamos?”.</p>
            <div className="community-metrics">
              <div>
                <strong>23</strong>
                <span>Provincias por recorrer</span>
              </div>
              <div>
                <strong>60 FPS</strong>
                <span>Tablero TFT en vivo</span>
              </div>
              <div>
                <strong>100%</strong>
                <span>Abierto a toda moto</span>
              </div>
            </div>
            <Link className="button button-dark button-shimmer" href="/ingresar?modo=registro">
              Conocé la comunidad <Icon name="arrow" size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* 03 · SEGURIDAD */}
      <section className="section-pad shell safety-section" id="seguridad">
        <div className="section-heading" data-reveal>
          <div>
            <span className="eyebrow">
              <span className="section-number">03</span> La seguridad también se comparte
            </span>
            <h2>
              Preparar la moto.
              <br />
              <em>Disfrutar el viaje.</em>
            </h2>
          </div>
          <div className="section-heading-aside">
            <p>
              La mejor salida es la que se disfruta desde el primer kilómetro. Hacé un repaso antes de encontrarte con la ruta.
            </p>
          </div>
        </div>
        <div className="safety-grid" data-reveal>
          <SafetyChecklist />
          <div className="safety-note-card">
            <div className="safety-emblem">
              <Icon name="helmet" size={30} />
            </div>
            <span className="eyebrow">Una pausa antes del camino</span>
            <h3>
              La mejor asistencia
              <br />
              es <em>llegar bien.</em>
            </h3>
            <p>
              Respetá tu ritmo, las distancias y las condiciones del camino. Cada rider es responsable de conducir con atención y cuidar a quienes comparten la ruta.
            </p>
            <div className="safety-rule">
              <span className="rule-number">01</span>
              <span>Documentación y equipo, siempre al día.</span>
            </div>
            <div className="safety-rule">
              <span className="rule-number">02</span>
              <span>Planificá las paradas y el combustible.</span>
            </div>
            <div className="safety-rule">
              <span className="rule-number">03</span>
              <span>Si algo no se siente bien, está bien volver.</span>
            </div>
          </div>
        </div>
      </section>

      {/* 04 · MODO SOLO */}
      <section className="live-editorial" id="en-vivo">
        <div className="shell live-editorial-grid" data-reveal>
          <div className="live-editorial-copy">
            <span className="eyebrow">
              <span className="section-number">04</span> Modo Solo · Ubicación bajo tu control
            </span>
            <h2>
              Una vuelta solo.
              <br />
              <em>Con alguien en casa.</em>
            </h2>
            <p>
              Cuando quieras compartir el camino, activá el GPS y enviá un enlace privado. Tu gente ve la última posición mientras estás en ruta. Finalizás la rodada y deja de estar disponible.
            </p>
            <div className="live-cta-row">
              <Link className="button button-dark button-shimmer" href="/mi-garage/rodar">
                Conocer Modo Solo <Icon name="arrow" size={17} />
              </Link>
              <Link className="button button-outline" href="/odometro">
                Abrir Odómetro TFT <Icon name="arrowUp" size={16} />
              </Link>
            </div>
          </div>
          <div className="solo-showcase-card" role="img" aria-label="Vista previa interactiva de Modo Solo en ruta">
            <img
              src="/images/modo-solo-ruta.jpg"
              alt="Motociclista rodando por la ruta al atardecer con estelas de luz"
              className="solo-bg-img"
            />
            <div className="solo-scrim" aria-hidden="true" />

            <div className="solo-card-inner">
              {/* 1. Barra superior */}
              <div className="solo-header">
                <span className="solo-live-pill">
                  <span className="solo-live-dot" />
                  EN VIVO · ENLACE PRIVADO ACTIVO
                </span>
                <span className="solo-lock-badge" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="4" y="11" width="16" height="10" rx="2" />
                    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                  </svg>
                </span>
              </div>

              {/* 2. Zona media: Vista desde casa + Pin GPS flotante */}
              <div className="solo-mid">
                <div className="solo-home-card">
                  <span className="solo-home-label">VISTA DESDE CASA</span>
                  <div className="solo-home-body">
                    <div className="solo-mini-map" aria-hidden="true">
                      <svg viewBox="0 0 64 56" fill="none">
                        <path d="M0 14h64M0 32h64M0 46h64M18 0v56M44 0v56" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
                        <path d="M8 46 C 20 42, 22 22, 34 26 S 46 32, 52 14" stroke="#34D399" strokeWidth="2.4" strokeLinecap="round" />
                        <circle cx="52" cy="14" r="4" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
                        <circle cx="8" cy="46" r="2.5" fill="#34D399" />
                      </svg>
                    </div>
                    <div className="solo-home-info">
                      <strong>En ruta (Ruta 40)</strong>
                      <small>Enlace compartido</small>
                    </div>
                  </div>
                  <div className="solo-home-viewer">
                    <span className="solo-viewer-avatar">M</span>
                    <div>
                      <strong>Mamá</strong>
                      <small>Familia viendo · Hace 12s</small>
                    </div>
                  </div>
                </div>

                <div className="solo-gps-pin">
                  <span className="solo-gps-pill">TU UBICACIÓN · EN RUTA</span>
                  <div className="solo-beacon" aria-hidden="true">
                    <span className="solo-beacon-ring ring-a" />
                    <span className="solo-beacon-ring ring-b" />
                    <span className="solo-beacon-core" />
                  </div>
                </div>
              </div>

              {/* 3. Bloque inferior */}
              <div className="solo-footer">
                <div className="solo-footer-title">COMPARTIENDO UBICACIÓN EN TIEMPO REAL</div>
                <div className="solo-footer-sub">Solo con tu enlace privado, sin registro público</div>
                <div className="solo-footer-meta">
                  <span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                      <path d="M16 16h5v5" />
                    </svg>
                    Actualización cada 15 s
                  </span>
                  <span className="solo-meta-check">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                    Finalizás la rodada y se borra
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* REDESIGNED $12K CINEMATIC CTA BAND */}
      <section className="cta-band" data-reveal>
        <div className="cta-bg-grid" aria-hidden="true" />
        <svg className="cta-bg-route" viewBox="0 0 1440 420" fill="none" preserveAspectRatio="none" aria-hidden="true">
          <path
            d="M-40 340 C 260 290, 420 120, 740 190 S 1140 330, 1480 80"
            stroke="rgba(255,255,255,0.16)"
            strokeWidth="2"
            strokeDasharray="8 10"
          />
          <path
            d="M-40 340 C 260 290, 420 120, 740 190 S 1140 330, 1480 80"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="3"
            className="cta-route-glow"
          />
        </svg>

        <div className="shell cta-inner">
          <div className="cta-copy">
            <span className="cta-kicker">
              <span className="cta-kicker-dot" />
              El camino te está esperando
            </span>
            <h2>
              Nos vemos
              <br />
              <em>en la ruta.</em>
            </h2>
            <p>
              Elegí un destino, encontrá tu grupo y salí a sumar kilómetros con el tablero TFT y tu gente conectada.
            </p>
            <div className="cta-actions">
              <Link className="button cta-primary-btn button-shimmer" href="/salidas">
                Encontrar una salida <Icon name="arrow" size={18} />
              </Link>
              <Link className="button cta-ghost-btn" href="/odometro">
                Ver Odómetro TFT <Icon name="arrowUp" size={16} />
              </Link>
            </div>
          </div>

          <div className="cta-emblem-card" aria-hidden="true">
            <div className="cta-emblem-ring" />
            <img src="/images/viajar-logo.png" alt="" className="cta-emblem-logo" />
            <div className="cta-emblem-meta">
              <span>ARGENTINA · 2026</span>
              <strong>32° 59&apos; S — 68° 50&apos; W</strong>
            </div>
          </div>
        </div>

        <div className="shell cta-strip" aria-hidden="true">
          <span>SALIDAS ABIERTAS</span>
          <span>MODO SOLO EN VIVO</span>
          <span>TABLERO TFT 60 FPS</span>
          <span>COMUNIDAD ARGENTINA</span>
        </div>
      </section>

      {/* 05 · FAQ */}
      <section className="section-pad shell faq-section" id="preguntas">
        <div className="faq-heading" data-reveal>
          <span className="eyebrow">
            <span className="section-number">05</span> Antes de arrancar
          </span>
          <h2>
            Preguntas
            <br />
            <em>de ruta.</em>
          </h2>
          <p>Lo básico para sumarte a la comunidad y rodar tranquilo desde el primer día.</p>
        </div>
        <div className="faq-list" data-reveal>
          <details>
            <summary>
              ¿Tengo que pertenecer a un club?<span>+</span>
            </summary>
            <p>
              No. Las salidas abiertas son para cualquier persona que quiera rodar. Cada organizador comparte los requisitos específicos de su encuentro.
            </p>
          </details>
          <details>
            <summary>
              ¿Puedo sumarme con cualquier moto?<span>+</span>
            </summary>
            <p>
              Depende de cada salida y del camino. Revisá la distancia y dificultad publicadas, y consultá al organizador si tenés dudas sobre tu moto.
            </p>
          </details>
          <details>
            <summary>
              ¿Cómo me anoto a una salida?<span>+</span>
            </summary>
            <p>
              Creá una cuenta gratis, abrí la ficha de la salida y elegí “Quiero sumarme”. Vas a ver el punto de encuentro y los datos para prepararte.
            </p>
          </details>
          <details>
            <summary>
              ¿ViajAR rastrea mi ubicación?<span>+</span>
            </summary>
            <p>
              Solo si activás Modo Solo. Ahí el navegador comparte una ubicación mientras la rodada está activa; vos elegís con quién compartir el enlace y podés finalizarla cuando quieras. Al detenerla se borran sus coordenadas y puntos registrados.
            </p>
          </details>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="shell footer-main">
          <div className="footer-brand-col">
            <Link href="/" className="brand footer-brand" aria-label="ViajAR, inicio">
              <img src="/images/viajar-logo.png" alt="ViajAR" className="footer-logo" />
            </Link>
            <p>
              Una comunidad argentina para quienes encuentran su lugar cuando empieza el camino.
            </p>
          </div>
          <div className="footer-links">
            <Link href="/rutas">Rutas</Link>
            <Link href="/salidas">Salidas</Link>
            <Link href="/mantenimiento">Mantenimiento</Link>
            <Link href="/odometro">Odómetro TFT</Link>
            <Link href="/mi-garage/rodar">Modo Solo</Link>
            <Link href="/ingresar?modo=registro">Crear cuenta</Link>
          </div>
        </div>
        <div className="shell footer-bottom">
          <span>© {new Date().getFullYear()} ViajAR · Hecho para rodar</span>
          <span>
            ARGENTINA <span className="footer-star" aria-hidden="true">·</span> 32° 59&apos; S
          </span>
        </div>
      </footer>
    </main>
  );
}
