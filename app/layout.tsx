import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SplashScreen } from "@/components/splash-screen";

export const metadata: Metadata = {
  title: "ViajAR — La ruta se disfruta en compañía",
  description: "Encontrá salidas abiertas, conocé riders cerca tuyo y prepará cada kilómetro con ViajAR, la comunidad motera argentina.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="es-AR"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet" /></head><body><SplashScreen /><a className="skip-link" href="#main-content">Saltar al contenido</a><SiteHeader /><div id="main-content" tabIndex={-1}>{children}</div></body></html>;
}
