import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { Icon } from "@/components/icons";
import { getCurrentUser } from "@/lib/auth";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ modo?: string | string[]; next?: string | string[] }> }) {
  const user = await getCurrentUser();
  if (user) redirect("/mi-garage");
  const params = await searchParams;
  const mode = Array.isArray(params.modo) ? params.modo[0] : params.modo;
  const next = Array.isArray(params.next) ? params.next[0] : params.next;
  const initialMode = mode === "registro" ? "signup" : "login";
  const redirectTo = next?.startsWith("/") && !next.startsWith("//") ? next : "/mi-garage";
  return <main className="auth-page">
    <aside className="auth-aside">
      <Link href="/" className="brand"><span className="brand-mark"><span>R</span><svg viewBox="0 0 22 28" fill="none"><path d="M3 25C10 21 5 17 11 13s5-7 8-10" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" /></svg></span><span>RUTARG</span></Link>
      <div className="auth-aside-copy"><span className="eyebrow"><Icon name="compass" size={15} /> COMUNIDAD MOTERA ARGENTINA</span><h1>El camino<br />se hace <em>juntos.</em></h1><p>Encontrá una salida cerca, conocé a quienes comparten tu pasión y sumá kilómetros a tu historia.</p></div>
      <div className="auth-aside-foot">MENDOZA · ARGENTINA · 2026</div>
    </aside>
    <section className="auth-form-side"><AuthForm initialMode={initialMode} redirectTo={redirectTo} /></section>
  </main>;
}
