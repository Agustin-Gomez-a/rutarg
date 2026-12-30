"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/icons";

const checks = [
  { id: "casco", label: "Casco abrochado y en buen estado" },
  { id: "neumaticos", label: "Presión y dibujo de neumáticos" },
  { id: "luces", label: "Luces, frenos y espejos" },
  { id: "papeles", label: "Licencia y documentación vigente" },
];

export function SafetyChecklist() {
  const [done, setDone] = useState<string[]>([]);
  const complete = useMemo(() => done.length === checks.length, [done]);
  const pct = Math.round((done.length / checks.length) * 100);

  function toggle(id: string) {
    setDone((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id]
    );
  }

  return (
    <div className="checklist-card">
      <div className="checklist-header">
        <span className="checklist-icon">
          <Icon name="shield" size={20} />
        </span>
        <span className="eyebrow">Antes de salir</span>
        <span className={`checklist-progress ${complete ? "is-complete" : ""}`}>
          {done.length}/{checks.length}
        </span>
      </div>
      <div className="checklist-bar" aria-hidden="true">
        <span
          className={`checklist-bar-fill ${complete ? "is-complete" : ""}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <h3>
        Un minuto que
        <br />
        <em>cuida el viaje.</em>
      </h3>
      <p>Un repaso simple antes de encontrarte con la ruta.</p>
      <div className="checklist-items">
        {checks.map((item) => {
          const checked = done.includes(item.id);
          return (
            <label className={`checklist-item ${checked ? "is-checked" : ""}`} key={item.id}>
              <input type="checkbox" checked={checked} onChange={() => toggle(item.id)} />
              <span className="custom-check">
                <Icon name="check" size={14} />
              </span>
              <span>{item.label}</span>
            </label>
          );
        })}
      </div>
      <div className="checklist-footnote">
        <span className={`status-dot ${complete ? "active" : ""}`} />
        {complete ? "Todo listo. ¡Buen camino!" : "Marcá cada punto a medida que lo revisás."}
      </div>
    </div>
  );
}
