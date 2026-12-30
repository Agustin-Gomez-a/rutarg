"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";

type User = { name: string; username: string } | null;

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<User>(null);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setUser(data?.user ?? null))
      .catch(() => setUser(null));
  }, [pathname]);

  useEffect(() => {
    let rafId = 0;
    const updateScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0);
      rafId = 0;
    };
    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(updateScroll);
    };
    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  const closeMenu = () => setMenuOpen(false);
  const isActive = (href: string) => pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="header-inner">
        <Link href="/" className="brand header-brand" aria-label="ViajAR, inicio" onClick={closeMenu}>
          <img src="/images/viajar-logo.png" alt="ViajAR" className="header-logo" />
        </Link>
        <button
          className="mobile-menu-toggle"
          type="button"
          aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name={menuOpen ? "close" : "menu"} size={22} />
        </button>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Navegación principal">
          <Link href="/rutas" className={isActive("/rutas") ? "is-active" : ""} onClick={closeMenu}>
            Rutas
          </Link>
          <Link href="/salidas" className={isActive("/salidas") ? "is-active" : ""} onClick={closeMenu}>
            Salidas
          </Link>
          <Link href="/mi-garage/rodar" className={isActive("/mi-garage/rodar") ? "is-active" : ""} onClick={closeMenu}>
            Modo Solo
          </Link>
          <Link href="/odometro" className={isActive("/odometro") ? "is-active" : ""} onClick={closeMenu}>
            Odómetro TFT
          </Link>
          <Link href="/mantenimiento" className={isActive("/mantenimiento") ? "is-active" : ""} onClick={closeMenu}>
            Mantenimiento
          </Link>
          <div className="nav-actions">
            {user ? (
              <Link className="button button-small header-garage-btn" href="/mi-garage" onClick={closeMenu}>
                Mi garage <Icon name="arrowUp" size={15} />
              </Link>
            ) : (
              <Link className="nav-login" href="/ingresar" onClick={closeMenu}>
                Entrar
              </Link>
            )}
            <Link
              className="button button-small header-cta-btn"
              href={user ? "/salidas" : "/ingresar?modo=registro"}
              onClick={closeMenu}
            >
              {user ? "Ver salidas" : "Sumarme"}
              <Icon name="arrow" size={15} />
            </Link>
          </div>
        </nav>
      </div>
      <span
        className="header-scroll-bar"
        aria-hidden="true"
        style={{ transform: `scaleX(${progress})` }}
      />
    </header>
  );
}
