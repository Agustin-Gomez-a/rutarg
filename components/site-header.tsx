"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";

type User = { name: string; username: string } | null;

function BrandMark() {
  return <span className="brand-mark" aria-hidden="true"><span>R</span><svg viewBox="0 0 22 28" fill="none"><path d="M3 25C10 21 5 17 11 13s5-7 8-10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /><path d="M7 19h5M10 11h5" stroke="#FAF9F6" strokeWidth="1.4" strokeLinecap="round" /></svg></span>;
}

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState<User>(null);

  useEffect(() => {
    fetch("/api/auth/me", { cache: "no-store" }).then((response) => response.ok ? response.json() : null).then((data) => setUser(data?.user ?? null)).catch(() => setUser(null));
  }, []);

  const closeMenu = () => setMenuOpen(false);
  return (
    <header className="site-header">
      <div className="header-inner">
        <Link href="/" className="brand" aria-label="RUTARG, inicio" onClick={closeMenu}>
          <BrandMark /><span>RUTARG</span>
        </Link>
        <button className="mobile-menu-toggle" type="button" aria-label={menuOpen ? "Cerrar menú" : "Abrir menú"} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
          <Icon name={menuOpen ? "close" : "menu"} size={22} />
        </button>
        <nav className={`main-nav ${menuOpen ? "is-open" : ""}`} aria-label="Navegación principal">
          <Link href="/salidas" onClick={closeMenu}>Salidas</Link>
          <Link href="/mi-garage/rodar" onClick={closeMenu}>Modo Solo</Link>
          <Link href="/odometro" onClick={closeMenu}>Odómetro TFT</Link>
          <a href="/#comunidad" onClick={closeMenu}>Comunidad</a>
          <a href="/#seguridad" onClick={closeMenu}>Seguridad</a>
          <a href="/#nosotros" onClick={closeMenu}>La historia</a>
          <div className="nav-actions">
            {user ? <Link className="button button-outline button-small" href="/mi-garage" onClick={closeMenu}>Mi garage <Icon name="arrowUp" size={15} /></Link> : <Link className="nav-login" href="/ingresar" onClick={closeMenu}>Entrar</Link>}
            <Link className="button button-dark button-small" href={user ? "/salidas" : "/ingresar?modo=registro"} onClick={closeMenu}>{user ? "Ver salidas" : "Sumarme"}<Icon name="arrow" size={15} /></Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
