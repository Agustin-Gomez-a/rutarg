"use client";

import { useRouter } from "next/navigation";
import { Icon } from "@/components/icons";

export function LogoutButton() {
  const router = useRouter();
  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }
  return <button className="button button-outline" type="button" onClick={logout}>Salir <Icon name="logout" size={16} /></button>;
}
