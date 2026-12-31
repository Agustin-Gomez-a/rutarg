"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { getModelsByBrand, MOTO_BRANDS, MOTO_YEARS } from "@/data/motos-catalog";
import type { UserMotorcycle } from "@/lib/motos";

export function GarageMotos({ initialMotos }: { initialMotos: UserMotorcycle[] }) {
  const [motos, setMotos] = useState<UserMotorcycle[]>(initialMotos);
  const [openForm, setOpenForm] = useState(initialMotos.length === 0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const [brand, setBrand] = useState("KTM");
  const [model, setModel] = useState("390 Adventure");
  const [customModel, setCustomModel] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [displacementCc, setDisplacementCc] = useState(373);
  const [odometerKm, setOdometerKm] = useState(0);
  const [serviceIntervalKm, setServiceIntervalKm] = useState(7500);
  const [fuelTankL, setFuelTankL] = useState(14.5);
  const [consumptionKml, setConsumptionKml] = useState(28);
  const [plate, setPlate] = useState("");
  const [notes, setNotes] = useState("");

  const modelsForBrand = getModelsByBrand(brand);

  function handleBrandChange(nextBrand: string) {
    setBrand(nextBrand);
    const list = getModelsByBrand(nextBrand);
    if (list[0]) {
      setModel(list[0].model);
      setCustomModel("");
      setDisplacementCc(list[0].displacementCc);
      setFuelTankL(list[0].fuelTankL);
      setConsumptionKml(list[0].consumptionKml);
      setServiceIntervalKm(list[0].serviceIntervalKm);
    } else {
      setModel("__custom__");
    }
  }

  function handleModelChange(nextModel: string) {
    setModel(nextModel);
    const entry = modelsForBrand.find((m) => m.model === nextModel);
    if (entry) {
      setCustomModel("");
      setDisplacementCc(entry.displacementCc);
      setFuelTankL(entry.fuelTankL);
      setConsumptionKml(entry.consumptionKml);
      setServiceIntervalKm(entry.serviceIntervalKm);
    }
  }

  function syncMotoToLocal(m: UserMotorcycle) {
    try {
      localStorage.setItem("rutarg_bike_name", `${m.brand} ${m.model} (${m.year})`);
      localStorage.setItem("rutarg_odo_km", String(m.odometerKm));
      localStorage.setItem("rutarg_service_km", String(m.nextServiceKm));
    } catch {
      // ignore storage errors
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const finalModel = model === "__custom__" ? customModel.trim() : model;
    if (!finalModel) {
      setError("Elegí o escribí el modelo de tu moto.");
      setBusy(false);
      return;
    }

    try {
      const res = await fetch("/api/motos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand,
          model: finalModel,
          year,
          displacementCc,
          odometerKm,
          serviceIntervalKm,
          nextServiceKm: odometerKm + serviceIntervalKm,
          fuelTankL,
          consumptionKml,
          plate,
          notes,
          isPrimary: motos.length === 0,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "No pudimos guardar la moto.");
      const created = data.moto as UserMotorcycle;
      setMotos((prev) => [created, ...prev]);
      syncMotoToLocal(created);
      setOpenForm(false);
      setPlate("");
      setNotes("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar la moto.");
    } finally {
      setBusy(false);
    }
  }

  async function handleUpdateKm(m: UserMotorcycle, nextKm: number) {
    const clean = Math.max(0, Math.round(nextKm));
    const res = await fetch(`/api/motos/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ odometerKm: clean }),
    });
    if (!res.ok) return;
    const data = await res.json();
    const updated = data.moto as UserMotorcycle;
    setMotos((prev) => prev.map((x) => (x.id === m.id ? updated : x)));
    syncMotoToLocal(updated);
  }

  async function handleDelete(id: string) {
    const res = await fetch(`/api/motos/${id}`, { method: "DELETE" });
    if (!res.ok) return;
    setMotos((prev) => prev.filter((x) => x.id !== id));
  }

  return (
    <section className="account-card garage-motos-card">
      <div className="garage-motos-head">
        <div>
          <span className="eyebrow">
            <Icon name="motorcycle" size={15} /> TUS MOTOS REGISTRADAS
          </span>
          <h2>Mi garage en la nube</h2>
        </div>
        <button
          type="button"
          className="button button-dark button-small"
          onClick={() => setOpenForm((v) => !v)}
        >
          {openForm ? "Cerrar formulario" : "Registrar moto"}
          <Icon name={openForm ? "close" : "plus"} size={15} />
        </button>
      </div>

      {openForm && (
        <form className="garage-moto-form" onSubmit={submit}>
          <div className="ride-form-grid">
            <div className="field">
              <label htmlFor="moto-brand">Marca</label>
              <select
                id="moto-brand"
                value={brand}
                onChange={(e) => handleBrandChange(e.target.value)}
              >
                {MOTO_BRANDS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="moto-model">Modelo (catálogo)</label>
              <select
                id="moto-model"
                value={model}
                onChange={(e) => handleModelChange(e.target.value)}
              >
                {modelsForBrand.map((m) => (
                  <option key={m.model} value={m.model}>
                    {m.model} ({m.displacementCc} cc)
                  </option>
                ))}
                <option value="__custom__">Otro modelo…</option>
              </select>
            </div>

            {model === "__custom__" && (
              <div className="field full">
                <label htmlFor="moto-custom-model">Escribí tu modelo</label>
                <input
                  id="moto-custom-model"
                  value={customModel}
                  onChange={(e) => setCustomModel(e.target.value)}
                  placeholder="Ej: XR 300L Tornado"
                  required
                />
              </div>
            )}

            <div className="field">
              <label htmlFor="moto-year">Año</label>
              <select
                id="moto-year"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {MOTO_YEARS.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label htmlFor="moto-cc">Cilindrada (cc)</label>
              <input
                id="moto-cc"
                type="number"
                min="50"
                max="2500"
                value={displacementCc}
                onChange={(e) => setDisplacementCc(Number(e.target.value) || 0)}
              />
            </div>

            <div className="field">
              <label htmlFor="moto-odo">Odómetro actual (km)</label>
              <input
                id="moto-odo"
                type="number"
                min="0"
                value={odometerKm}
                onChange={(e) => setOdometerKm(Number(e.target.value) || 0)}
              />
            </div>

            <div className="field">
              <label htmlFor="moto-interval">Intervalo de service (km)</label>
              <input
                id="moto-interval"
                type="number"
                min="500"
                step="500"
                value={serviceIntervalKm}
                onChange={(e) => setServiceIntervalKm(Number(e.target.value) || 4000)}
              />
            </div>

            <div className="field">
              <label htmlFor="moto-tank">Tanque (litros)</label>
              <input
                id="moto-tank"
                type="number"
                step="0.1"
                min="1"
                value={fuelTankL}
                onChange={(e) => setFuelTankL(Number(e.target.value) || 1)}
              />
            </div>

            <div className="field">
              <label htmlFor="moto-kml">Consumo aprox (km/L)</label>
              <input
                id="moto-kml"
                type="number"
                step="0.5"
                min="1"
                value={consumptionKml}
                onChange={(e) => setConsumptionKml(Number(e.target.value) || 1)}
              />
            </div>

            <div className="field">
              <label htmlFor="moto-plate">Patente (opcional)</label>
              <input
                id="moto-plate"
                value={plate}
                onChange={(e) => setPlate(e.target.value.toUpperCase())}
                placeholder="A123BCD"
              />
            </div>

            <div className="field">
              <label htmlFor="moto-notes">Notas (opcional)</label>
              <input
                id="moto-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Ej: Cubiertas 80/20, baúl aluminio"
              />
            </div>
          </div>

          {error && <p className="form-error">{error}</p>}
          <div className="garage-form-foot">
            <small>Al registrar la moto, se sincroniza con el Odómetro TFT y Mantenimiento.</small>
            <button type="submit" className="button button-red button-shimmer" disabled={busy}>
              {busy ? "Guardando…" : "Guardar moto"}
              <Icon name="check" size={16} />
            </button>
          </div>
        </form>
      )}

      {motos.length === 0 ? (
        <p className="empty-rides">
          Todavía no registraste ninguna moto. Elegila del catálogo arriba para calcular autonomía, nafta y service automáticamente.
        </p>
      ) : (
        <div className="garage-moto-list">
          {motos.map((m) => {
            const kmLeft = Math.round(m.nextServiceKm - m.odometerKm);
            const range = m.fuelTankL && m.consumptionKml ? Math.round(m.fuelTankL * m.consumptionKml) : null;
            return (
              <article key={m.id} className="garage-moto-item">
                <div className="garage-moto-top">
                  <div>
                    <strong>
                      {m.brand} {m.model} <span>{m.year}</span>
                    </strong>
                    <small>
                      {m.displacementCc ? `${m.displacementCc} cc` : ""}
                      {m.plate ? ` · ${m.plate}` : ""}
                      {range ? ` · Autonomía ~${range} km` : ""}
                    </small>
                  </div>
                  <button
                    type="button"
                    className="maint-del-btn"
                    aria-label={`Eliminar ${m.brand} ${m.model}`}
                    onClick={() => handleDelete(m.id)}
                  >
                    <Icon name="close" size={14} />
                  </button>
                </div>

                <div className="garage-moto-stats">
                  <div>
                    <small>Odómetro</small>
                    <div className="garage-km-edit">
                      <input
                        type="number"
                        defaultValue={m.odometerKm}
                        onBlur={(e) => {
                          const val = Number(e.target.value);
                          if (Number.isFinite(val) && val !== m.odometerKm) {
                            handleUpdateKm(m, val);
                          }
                        }}
                      />
                      <span>km</span>
                    </div>
                  </div>
                  <div>
                    <small>Próximo service</small>
                    <strong className={kmLeft <= 500 ? "is-alert-text" : ""}>
                      {kmLeft > 0 ? `En ${kmLeft} km` : `Vencido (${Math.abs(kmLeft)} km)`}
                    </strong>
                  </div>
                  <div>
                    <small>Consumo / Tanque</small>
                    <strong>
                      {m.consumptionKml ?? "—"} km/L · {m.fuelTankL ?? "—"} L
                    </strong>
                  </div>
                </div>

                {m.notes && <p className="garage-moto-notes">{m.notes}</p>}

                <div className="account-action-row">
                  <Link
                    href="/odometro"
                    onClick={() => syncMotoToLocal(m)}
                    className="button button-outline button-small"
                  >
                    Usar en Odómetro TFT
                  </Link>
                  <Link
                    href="/mantenimiento"
                    onClick={() => syncMotoToLocal(m)}
                    className="account-secondary-link"
                  >
                    Ir a Mantenimiento <Icon name="arrowUp" size={14} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
