"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

type Mode = "login" | "signup";
type DemoAccount = { username: string; name: string; city: string; bikeModel: string };
const demoAccounts: DemoAccount[] = [
  { username: "rodar.sur", name: "Lucía Fernández", city: "Mendoza", bikeModel: "Royal Enfield Himalayan 450" },
  { username: "andres.mza", name: "Andrés Quiroga", city: "Godoy Cruz", bikeModel: "Honda CB 500X" },
];

export function AuthForm({ initialMode = "login", redirectTo = "/mi-garage" }: { initialMode?: Mode; redirectTo?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [bikeModel, setBikeModel] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event?: FormEvent<HTMLFormElement>, demo?: DemoAccount) {
    event?.preventDefault();
    setError("");
    setBusy(true);
    const payload = demo ? { username: demo.username, password: "rutarg2026" } : mode === "login"
      ? { username, password }
      : { username, password, name, city, bikeModel };
    try {
      const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/signup", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "No pudimos completar el acceso.");
      router.push(redirectTo);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Ocurrió un error. Probá otra vez.");
    } finally {
      setBusy(false);
    }
  }

  function changeMode(next: Mode) {
    setMode(next);
    setError("");
  }

  return <div className="auth-form-wrap">
    <a href="/" className="back-link"><Icon name="arrow" size={15} style={{ transform: "rotate(180deg)" }} /> Volver al inicio</a>
    <h2>{mode === "login" ? "Qué bueno verte." : "Bienvenido a la ruta."}</h2>
    <p className="auth-subtitle">{mode === "login" ? "Entrá a tu cuenta y encontrá tu próximo camino." : "Creá tu perfil y sumate a una salida abierta."}</p>
    <div className="auth-tabs" role="tablist" aria-label="Tipo de acceso">
      <button className={`auth-tab ${mode === "login" ? "is-active" : ""}`} type="button" role="tab" aria-selected={mode === "login"} onClick={() => changeMode("login")}>Iniciar sesión</button>
      <button className={`auth-tab ${mode === "signup" ? "is-active" : ""}`} type="button" role="tab" aria-selected={mode === "signup"} onClick={() => changeMode("signup")}>Crear cuenta</button>
    </div>
    <a
      href="/api/auth/google"
      className="button"
      style={{
        width: "100%",
        justifyContent: "center",
        marginBottom: "1rem",
        background: "#ffffff",
        color: "#111827",
        border: "1px solid #d1d5db",
        fontWeight: 600,
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
        <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
      </svg>
      Continuar con Google
    </a>
    <form onSubmit={(event) => submit(event)}>
      <div className="form-grid">
        {mode === "signup" && <>
          <div className="field full"><label htmlFor="name">Nombre y apellido</label><input autoComplete="name" id="name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Cómo te llamás" required minLength={2} maxLength={80} /></div>
        </>}
        <div className="field full"><label htmlFor="username">Nombre de usuario</label><input autoComplete="username" id="username" value={username} onChange={(event) => setUsername(event.target.value)} placeholder="por ejemplo, rodar.sur" required minLength={3} maxLength={24} pattern="[a-zA-Z0-9._]+" /></div>
        {mode === "signup" && <>
          <div className="field"><label htmlFor="city">Ciudad</label><input autoComplete="address-level2" id="city" value={city} onChange={(event) => setCity(event.target.value)} placeholder="Tu ciudad" required minLength={2} maxLength={80} /></div>
          <div className="field"><label htmlFor="bike">Tu moto <span>(opcional)</span></label><input id="bike" value={bikeModel} onChange={(event) => setBikeModel(event.target.value)} placeholder="Marca y modelo" maxLength={80} /></div>
        </>}
        <div className="field full"><label htmlFor="password">Contraseña</label><input autoComplete={mode === "login" ? "current-password" : "new-password"} id="password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder={mode === "login" ? "Tu contraseña" : "Al menos 8 caracteres"} required minLength={8} maxLength={100} /></div>
      </div>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-red auth-submit" type="submit" disabled={busy}>{busy ? "Un momento…" : mode === "login" ? "Entrar a RUTARG" : "Crear mi cuenta"}<Icon name="arrow" size={17} /></button>
      <p className="form-legal">Al continuar, aceptás usar RUTARG con respeto y responsabilidad en la ruta.</p>
    </form>
    {mode === "login" && <div className="demo-login"><span>Probá la demo</span><div className="demo-accounts">{demoAccounts.map((account) => <button className="demo-account" type="button" key={account.username} disabled={busy} onClick={() => submit(undefined, account)}><strong>{account.name}</strong><small>{account.username} · acceso de prueba</small></button>)}</div></div>}
  </div>;
}
