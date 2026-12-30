"use client";

import { useMemo, useState } from "react";
import { RideCard } from "@/components/ride-card";
import { Icon } from "@/components/icons";
import { provinces, type Ride } from "@/lib/demo-data";

export function RideBoard({ rides }: { rides: Ride[] }) {
  const [province, setProvince] = useState("Todas");
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => rides.filter((ride) => {
    const inProvince = province === "Todas" || ride.province === province;
    const text = `${ride.title} ${ride.province} ${ride.meetingPoint} ${ride.organizerName}`.toLowerCase();
    return inProvince && text.includes(query.toLowerCase().trim());
  }), [rides, province, query]);

  return <>
    <div className="ride-toolbar">
      <label className="ride-search"><Icon name="compass" size={18} /><input aria-label="Buscar salidas" placeholder="Buscá por ruta, provincia o punto de encuentro" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <div className="province-filters" role="group" aria-label="Filtrar por provincia">{provinces.map((item) => <button key={item} type="button" className={`filter-chip ${province === item ? "is-active" : ""}`} aria-pressed={province === item} onClick={() => setProvince(item)}>{item}</button>)}</div>
    </div>
    <div className="ride-results" aria-live="polite">{filtered.length ? filtered.map((ride, index) => <RideCard ride={ride} index={index} key={ride.id} />) : <div className="no-results"><span className="eyebrow">No encontramos esa salida</span><p>Probá con otra palabra o elegí otra provincia.</p><button className="button button-outline" type="button" onClick={() => { setQuery(""); setProvince("Todas"); }}>Limpiar búsqueda</button></div>}</div>
  </>;
}
