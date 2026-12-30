import Link from "next/link";
import { Icon } from "@/components/icons";
import { RideCard } from "@/components/ride-card";
import { HeroScratchReveal } from "@/components/hero-scratch-reveal";
import { SafetyChecklist } from "@/components/safety-checklist";
import type { Ride } from "@/lib/demo-data";

function RoutePreview() {
  return <div className="route-preview" aria-label="Ilustración de una ruta entre montañas">
    <div className="route-preview-top"><span className="live-pill"><span className="status-dot" />TRAZO DE EJEMPLO</span><span className="map-label">MZA · 32° 59' S</span></div>
    <div className="topo topo-a" /><div className="topo topo-b" /><div className="topo topo-c" />
    <svg className="route-drawing" viewBox="0 0 560 360" role="img" aria-label="Trazo de ruta hacia Potrerillos">
      <path className="route-shadow" d="M-14 251 C 44 242, 63 188, 114 195 S 170 269, 218 244 S 264 165, 318 173 S 361 235, 412 195 S 483 102, 574 117" />
      <path className="route-dash" d="M-14 251 C 44 242, 63 188, 114 195 S 170 269, 218 244 S 264 165, 318 173 S 361 235, 412 195 S 483 102, 574 117" />
      <circle cx="114" cy="195" r="5" className="route-stop" /><circle cx="318" cy="173" r="5" className="route-stop" />
      <circle cx="479" cy="122" r="9" className="route-end" /><circle cx="479" cy="122" r="3" className="route-end-center" />
      <text x="52" y="161">LUJÁN</text><text x="302" y="143">CACHEUTA</text><text x="448" y="92">DESTINO</text>
    </svg>
    <div className="map-caption"><span className="map-caption-icon"><Icon name="route" size={17} /></span><span><strong>Camino a Potrerillos</strong><small>Asfalto · curvas · montaña</small></span><span className="map-distance">124<span>KM</span></span></div>
    <div className="route-coordinates"><span>33° 00' 11.3" S</span><span>CORDILLERA DE LOS ANDES</span></div>
  </div>;
}

export function LandingPage({ rides }: { rides: Ride[] }) {
  return <main>
    <section className="hero-section shell">
      <div className="hero-copy">
        <div className="eyebrow hero-kicker"><span className="kicker-line" />Comunidad motera argentina</div>
        <h1>La ruta se disfruta<br />más <em>en compañía.</em></h1>
        <p className="hero-lede">Encontrá gente que comparte tus ganas de rodar. Salidas abiertas, caminos nuevos y una comunidad que te espera del otro lado del casco.</p>
        <div className="hero-actions"><Link className="button button-red" href="/salidas">Explorar salidas <Icon name="arrow" size={18} /></Link><Link className="hero-secondary" href="/ingresar?modo=registro">Soy parte de la ruta <Icon name="arrowUp" size={15} /></Link></div>
        <div className="hero-note"><span className="avatar-stack"><i>R</i><i>M</i><i>+</i></span><span>Una comunidad abierta, <strong>sin importar tu cilindrada.</strong></span></div>
      </div>
      <div className="hero-visual"><HeroScratchReveal imageSrc="/images/potrerillos.jpg"><RoutePreview /></HeroScratchReveal><div className="visual-index"><span>01 / 04</span><span>UN CAMINO, MUCHAS HISTORIAS</span></div></div>
      <a className="scroll-cue" href="#salidas"><span>DESCUBRÍ TU PRÓXIMA RUTA</span><span className="scroll-line" /></a>
    </section>

    <section className="manifesto-band" id="comunidad">
      <div className="shell manifesto-inner"><span className="eyebrow">RUTARG · Rodar nos une</span><p>Hay caminos que se disfrutan más <em>cuando alguien te acompaña.</em></p><Link href="/salidas" aria-label="Explorar salidas"><Icon name="arrowUp" size={21} /></Link></div>
    </section>

    <section className="section-pad shell rides-section" id="salidas">
      <div className="section-heading"><div><span className="eyebrow"><span className="section-number">01</span> Próximas salidas</span><h2>Tu próximo plan<br />está <em>en el camino.</em></h2></div><div className="section-heading-aside"><p>No hace falta conocer a nadie para empezar. Elegí una salida abierta y sumate a rodar.</p><Link className="text-link text-link-wide" href="/salidas">Ver todas las salidas <Icon name="arrow" size={17} /></Link></div></div>
      <div className="ride-grid">{rides.slice(0, 3).map((ride, index) => <RideCard key={ride.id} ride={ride} index={index} />)}</div>
      <div className="rides-mobile-link"><Link className="button button-outline" href="/salidas">Ver todas las salidas <Icon name="arrow" size={17} /></Link></div>
    </section>

    <section className="community-section" id="nosotros">
      <div className="shell community-grid"><div className="community-art"><div className="sun-orbit orbit-one" /><div className="sun-orbit orbit-two" /><div className="sun-orbit orbit-three" /><div className="road-symbol"><svg viewBox="0 0 360 320" fill="none" aria-label="Una ruta que forma la letra R"><path d="M68 266V58h100c66 0 95 77 43 115l74 93" stroke="#27272A" strokeWidth="28" strokeLinecap="round" strokeLinejoin="round" /><path d="M68 266V58h100c66 0 95 77 43 115l74 93" stroke="#DC2626" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="1 0"/><path d="M68 92h20M68 145h20M181 174l15 14M223 226l15 14" stroke="#FAF9F6" strokeWidth="5" strokeLinecap="round"/></svg><span>R</span></div><div className="art-caption"><span className="eyebrow">MENDOZA · ARGENTINA</span><span className="art-caption-line" /></div></div>
        <div className="community-copy"><span className="eyebrow"><span className="section-number">02</span> Una comunidad, muchos caminos</span><h2>La moto te lleva.<br /><em>La gente te trae.</em></h2><p>RUTARG nace de una idea sencilla: que encontrar con quién salir sea tan fácil como elegir el camino. Sin tener que pertenecer a un club. Sin dejar a nadie afuera.</p><p className="community-quote">Cada viaje empieza con un “¿vamos?”.</p><Link className="button button-dark" href="/ingresar?modo=registro">Conocé la comunidad <Icon name="arrow" size={18} /></Link></div>
      </div>
    </section>

    <section className="section-pad shell safety-section" id="seguridad">
      <div className="section-heading"><div><span className="eyebrow"><span className="section-number">03</span> La seguridad también se comparte</span><h2>Preparar la moto.<br /><em>Disfrutar el viaje.</em></h2></div><div className="section-heading-aside"><p>La mejor salida es la que se disfruta desde el primer kilómetro. Hacé un repaso antes de encontrarte con la ruta.</p></div></div>
      <div className="safety-grid"><SafetyChecklist /><div className="safety-note-card"><div className="safety-emblem"><Icon name="helmet" size={30} /></div><span className="eyebrow">Una pausa antes del camino</span><h3>La mejor asistencia<br />es <em>llegar bien.</em></h3><p>Respetá tu ritmo, las distancias y las condiciones del camino. Cada rider es responsable de conducir con atención y cuidar a quienes comparten la ruta.</p><div className="safety-rule"><span className="rule-number">01</span><span>Documentación y equipo, siempre al día.</span></div><div className="safety-rule"><span className="rule-number">02</span><span>Planificá las paradas y el combustible.</span></div><div className="safety-rule"><span className="rule-number">03</span><span>Si algo no se siente bien, está bien volver.</span></div></div></div>
    </section>

    <section className="live-editorial" id="en-vivo"><div className="shell live-editorial-grid"><div className="live-editorial-copy"><span className="eyebrow"><span className="section-number">04</span> Modo Solo · Ubicación bajo tu control</span><h2>Una vuelta solo.<br /><em>Con alguien en casa.</em></h2><p>Cuando quieras compartir el camino, activá el GPS y enviá un enlace privado. Tu gente ve la última posición mientras estás en ruta. Finalizás la rodada y deja de estar disponible.</p><Link className="button button-dark" href="/mi-garage/rodar">Conocer Modo Solo <Icon name="arrow" size={17} /></Link></div><div className="live-editorial-art"><div className="live-editorial-top"><span className="live-pill"><span className="status-dot active" /> VOS DECIDÍS CUÁNDO</span><Icon name="shield" size={19} /></div><div className="live-pulse"><span /><i /><b /></div><div className="live-editorial-coords"><span>UBICACIÓN COMPARTIDA</span><strong>SOLO CON TU ENLACE</strong></div><div className="live-editorial-bottom"><span><Icon name="clock" size={15} /> Actualización cada 15 s</span><span><Icon name="close" size={15} /> Finalizás cuando quieras</span></div></div></div></section>

    <section className="cta-band"><div className="shell cta-inner"><span className="eyebrow">El camino te está esperando</span><h2>Nos vemos <em>en la ruta.</em></h2><p>Elegí un destino. Encontrá tu grupo. Y arrancá cuando quieras.</p><Link className="button button-paper" href="/salidas">Encontrar una salida <Icon name="arrow" size={18} /></Link><span className="cta-stamp">R<br /><i>ARG</i></span></div></section>

    <section className="section-pad shell faq-section" id="preguntas">
      <div className="faq-heading"><span className="eyebrow"><span className="section-number">05</span> Antes de arrancar</span><h2>Preguntas<br /><em>de ruta.</em></h2><p>Lo básico para sumarte a la comunidad.</p></div>
      <div className="faq-list">
        <details><summary>¿Tengo que pertenecer a un club?<span>+</span></summary><p>No. Las salidas abiertas son para cualquier persona que quiera rodar. Cada organizador comparte los requisitos específicos de su encuentro.</p></details>
        <details><summary>¿Puedo sumarme con cualquier moto?<span>+</span></summary><p>Depende de cada salida y del camino. Revisá la distancia y dificultad publicadas, y consultá al organizador si tenés dudas sobre tu moto.</p></details>
        <details><summary>¿Cómo me anoto a una salida?<span>+</span></summary><p>Creá una cuenta gratis, abrí la ficha de la salida y elegí “Quiero sumarme”. Vas a ver el punto de encuentro y los datos para prepararte.</p></details>
        <details><summary>¿RUTARG rastrea mi ubicación?<span>+</span></summary><p>Solo si activás Modo Solo. Ahí el navegador comparte una ubicación mientras la rodada está activa; vos elegís con quién compartir el enlace y podés finalizarla cuando quieras. Al detenerla se borran sus coordenadas y puntos registrados.</p></details>
      </div>
    </section>

    <footer className="site-footer"><div className="shell footer-main"><Link href="/" className="brand footer-brand"><span className="brand-mark"><span>R</span><svg viewBox="0 0 22 28" fill="none"><path d="M3 25C10 21 5 17 11 13s5-7 8-10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg></span><span>RUTARG</span></Link><p>Una comunidad argentina para quienes encuentran<br />su lugar cuando empieza el camino.</p><div className="footer-links"><Link href="/salidas">Salidas</Link><Link href="/ingresar?modo=registro">Crear cuenta</Link><a href="#seguridad">Seguridad vial</a></div></div><div className="shell footer-bottom"><span>© {new Date().getFullYear()} RUTARG · Hecho para rodar</span><span>ARGENTINA <span className="footer-star" aria-hidden="true">·</span></span></div></footer>
  </main>;
}
