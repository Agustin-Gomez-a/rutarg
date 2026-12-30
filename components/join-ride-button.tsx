"use client";

import { useState } from "react";
import { Icon } from "@/components/icons";

export function JoinRideButton({ rideId }: { rideId: string }) {
  const [state, setState] = useState<"idle" | "loading" | "joined" | "error">("idle");
  const [message, setMessage] = useState("");
  async function join() {
    setState("loading");
    setMessage("");
    try {
      const response = await fetch(`/api/rides/${rideId}/join`, { method: "POST" });
      const data = await response.json();
      if (response.status === 401) {
        window.location.href = `/ingresar?next=${encodeURIComponent(`/salidas/${rideId}`)}`;
        return;
      }
      if (!response.ok) throw new Error(data.error ?? "No pudimos guardar tu inscripción.");
      setState("joined");
      setMessage(data.alreadyJoined ? "Ya estabas anotado. ¡Nos vemos en la salida!" : "Listo, ya estás anotado. ¡Nos vemos en la salida!");
    } catch (error) {
      setState("error");
      setMessage(error instanceof Error ? error.message : "Probá nuevamente en un momento.");
    }
  }
  return <>
    {state === "joined" ? <div className="button button-outline joined-button"><Icon name="check" size={17} /> Ya estás anotado</div> : <button className="button button-red" type="button" onClick={join} disabled={state === "loading"}>{state === "loading" ? "Anotándote…" : "Quiero sumarme"}<Icon name="arrow" size={17} /></button>}
    {message && <p className={state === "error" ? "form-error" : "inline-notice"} role="status">{message}</p>}
  </>;
}
