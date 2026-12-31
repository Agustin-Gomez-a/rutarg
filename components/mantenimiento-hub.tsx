"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/icons";
import type { UserMotorcycle } from "@/lib/motos";

type TabId = "service" | "bitacora" | "limpieza" | "papeles" | "combustible";

type ServiceItem = {
  id: string;
  label: string;
  intervalKm: number;
  lastDoneKm: number;
  note: string;
};

type LogEntry = {
  id: string;
  date: string;
  km: number;
  task: string;
  shop: string;
  costArs: number;
};

type DocItem = {
  id: string;
  label: string;
  dueDate: string;
  note: string;
};

const DEFAULT_SERVICES: ServiceItem[] = [
  { id: "cadena-lub", label: "Limpieza y lubricación de cadena", intervalKm: 600, lastDoneKm: 12100, note: "También después de lluvia o tierra." },
  { id: "tension-cadena", label: "Tensión y alineación de cadena", intervalKm: 1000, lastDoneKm: 11800, note: "Revisar holgura según manual con peso." },
  { id: "aceite", label: "Aceite y filtro de aceite", intervalKm: 4000, lastDoneKm: 10000, note: "Clave para cuidar temperatura y embrague." },
  { id: "frenos", label: "Pastillas y líquido de frenos", intervalKm: 6000, lastDoneKm: 9500, note: "Controlar espesor delantero y trasero." },
  { id: "filtro-aire", label: "Limpieza / cambio de filtro de aire", intervalKm: 8000, lastDoneKm: 8000, note: "Acortar intervalo si hacés ripio." },
  { id: "refrigerante", label: "Líquido refrigerante y bujías", intervalKm: 12000, lastDoneKm: 6000, note: "Ideal antes de temporada de calor." },
];

const DEFAULT_LOGS: LogEntry[] = [
  { id: "log-1", date: "2026-11-18", km: 12100, task: "Limpieza y lubricación de cadena", shop: "En casa (Motul C2)", costArs: 0 },
  { id: "log-2", date: "2026-09-24", km: 10000, task: "Service 10.000 km · Aceite + filtro", shop: "Taller oficial", costArs: 95000 },
];

const DEFAULT_DOCS: DocItem[] = [
  { id: "seguro", label: "Seguro obligatorio", dueDate: "2027-02-15", note: "Tener póliza digital y comprobante." },
  { id: "vtv", label: "VTV / RTO", dueDate: "2027-04-30", note: "Luces, cubiertas, escape y frenos." },
  { id: "registro", label: "Licencia de conducir", dueDate: "2028-06-12", note: "Verificar categoría según cilindrada." },
  { id: "patente", label: "Patente al día", dueDate: "2027-01-20", note: "Llevar cédula verde/azul física o Mi Argentina." },
];

const CLEANING_ZONES = [
  {
    id: "transmision",
    title: "Transmisión y cadena",
    avoid: "Evitá el chorro de hidrolavadora directo sobre los retenes O-ring o X-ring.",
    steps: [
      "Aplicá desengrasante específico con pincel suave en cadena y corona.",
      "Enjuagá con agua sin presión y secá por completo con trapo de microfibra.",
      "Rodá 5 min o dejá orear antes de aplicar lubricante desde la cara interna.",
    ],
  },
  {
    id: "plasticos",
    title: "Carenado, tanque y pintura",
    avoid: "No uses detergente de cocina ni laves al sol directo (mancha el barniz).",
    steps: [
      "Enjuagá primero la tierra suelta de arriba hacia abajo para no rayar.",
      "Lavá con shampoo neutro pH balanceado y guante de microfibra.",
      "Secá con paño limpio y aplicá cera rápida con protección UV.",
    ],
  },
  {
    id: "frenos",
    title: "Frenos, llantas y suspensiones",
    avoid: "Nunca apliques silicona ni lubricante cerca de discos o pastillas.",
    steps: [
      "Limpiá los barrales de la horquilla con paño húmedo para cuidar retenes.",
      "Pasá limpiafrenos solo sobre el disco si tuvo grasa o spray de cadena.",
      "Revisá presión de cubiertas en frío y estado de rayas o cortes.",
    ],
  },
  {
    id: "casco",
    title: "Casco, visor y equipo",
    avoid: "No uses alcohol ni limpiavidrios con amoníaco en el visor.",
    steps: [
      "Apoyá papel húmedo tibio 5 min en el visor para ablandar bichos sin rayar.",
      "Retirá interiores desmontables y lavalos a mano con jabón neutro.",
      "Secá siempre a la sombra en lugar ventilado antes de volver a guardar.",
    ],
  },
];

function docStatus(dueDate: string) {
  const diffDays = Math.ceil((new Date(dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { label: `Vencido hace ${Math.abs(diffDays)} d`, cls: "status-danger" };
  if (diffDays <= 30) return { label: `Vence en ${diffDays} d`, cls: "status-warn" };
  return { label: `Vigente · ${diffDays} d`, cls: "status-ok" };
}

/**
 * Estimates realistic km/L based on displacement (cc), year, and cylinder count.
 */
function estimateKmPerLiter(cc: number, year: number, cylinders: number): number {
  const safeCc = Math.max(50, cc);
  // Base curve for modern fuel-injected motorcycles
  let base = 46 * Math.pow(150 / safeCc, 0.42);
  // Cylinder count factor (multi-cylinder tends to use slightly more at equal cc)
  if (cylinders === 2) base *= 0.94;
  else if (cylinders === 3) base *= 0.89;
  else if (cylinders >= 4) base *= 0.84;
  // Age factor (older bikes / carburetors typically slightly less efficient)
  const age = Math.max(0, new Date().getFullYear() - year);
  const agePenalty = Math.min(0.18, age * 0.008);
  base *= 1 - agePenalty;
  return Math.max(10, Math.min(55, Math.round(base * 10) / 10));
}

function guessCylinders(cc: number): number {
  if (cc <= 360) return 1;
  if (cc <= 780) return 2;
  if (cc <= 950) return 2;
  return 2;
}

export function MantenimientoHub({
  initialTab = "service",
  isLoggedIn = false,
  userName = null,
  userMotos = [],
}: {
  initialTab?: TabId;
  isLoggedIn?: boolean;
  userName?: string | null;
  userMotos?: UserMotorcycle[];
}) {
  const [tab, setTab] = useState<TabId>(initialTab);
  const [selectedMotoId, setSelectedMotoId] = useState<string>(userMotos[0]?.id ?? "");
  const activeMoto = useMemo(
    () => userMotos.find((m) => m.id === selectedMotoId) ?? userMotos[0] ?? null,
    [userMotos, selectedMotoId]
  );

  const [odoKm, setOdoKm] = useState<number>(activeMoto ? Math.round(activeMoto.odometerKm) : 12480);
  const [bikeName, setBikeName] = useState<string>(
    activeMoto ? `${activeMoto.brand} ${activeMoto.model} (${activeMoto.year})` : "Moto Demo · Himalayan 450"
  );
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [logs, setLogs] = useState<LogEntry[]>(DEFAULT_LOGS);
  const [docs, setDocs] = useState<DocItem[]>(DEFAULT_DOCS);
  const [checkedClean, setCheckedClean] = useState<string[]>([]);
  const [savingKm, setSavingKm] = useState(false);

  // New log entry form
  const [newTask, setNewTask] = useState("");
  const [newShop, setNewShop] = useState("");
  const [newCost, setNewCost] = useState("");

  // Fuel calculator mode: "moto" (if logged in & has moto) vs "manual"
  const [fuelMode, setFuelMode] = useState<"moto" | "manual">(activeMoto ? "moto" : "manual");
  const [tripKm, setTripKm] = useState(250);
  const [calcCc, setCalcCc] = useState(activeMoto?.displacementCc ?? 450);
  const [calcYear, setCalcYear] = useState(activeMoto?.year ?? 2025);
  const [calcCylinders, setCalcCylinders] = useState(
    guessCylinders(activeMoto?.displacementCc ?? 450)
  );
  const [tankLiters, setTankLiters] = useState(activeMoto?.fuelTankL ?? 17);
  const [kmPerLiter, setKmPerLiter] = useState(
    activeMoto?.consumptionKml ?? estimateKmPerLiter(activeMoto?.displacementCc ?? 450, activeMoto?.year ?? 2025, 1)
  );
  const [fuelPrice, setFuelPrice] = useState(1350);
  const [ridersCount, setRidersCount] = useState(1);

  // Sync when switching user motorcycle
  useEffect(() => {
    if (!activeMoto) return;
    setOdoKm(Math.round(activeMoto.odometerKm));
    setBikeName(`${activeMoto.brand} ${activeMoto.model} (${activeMoto.year})`);
    if (fuelMode === "moto") {
      const cc = activeMoto.displacementCc ?? 300;
      const yr = activeMoto.year;
      const cyl = guessCylinders(cc);
      setCalcCc(cc);
      setCalcYear(yr);
      setCalcCylinders(cyl);
      setTankLiters(activeMoto.fuelTankL ?? 15);
      setKmPerLiter(activeMoto.consumptionKml ?? estimateKmPerLiter(cc, yr, cyl));
    }
  }, [activeMoto, fuelMode]);

  // Hydrate persisted state from localStorage
  useEffect(() => {
    try {
      if (!activeMoto) {
        const savedOdo = localStorage.getItem("rutarg_odo_km");
        const savedBike = localStorage.getItem("rutarg_bike_name");
        if (savedOdo) setOdoKm(Math.round(parseFloat(savedOdo) || 12480));
        if (savedBike) setBikeName(savedBike);
      }
      const savedServices = localStorage.getItem("viajar_services_v1");
      const savedLogs = localStorage.getItem("viajar_logs_v1");
      const savedDocs = localStorage.getItem("viajar_docs_v1");
      const savedClean = localStorage.getItem("viajar_clean_v1");

      if (savedServices) setServices(JSON.parse(savedServices));
      if (savedLogs) setLogs(JSON.parse(savedLogs));
      if (savedDocs) setDocs(JSON.parse(savedDocs));
      if (savedClean) setCheckedClean(JSON.parse(savedClean));
    } catch {
      // ignore storage issues
    }
  }, [activeMoto]);

  useEffect(() => {
    try {
      localStorage.setItem("viajar_services_v1", JSON.stringify(services));
      localStorage.setItem("viajar_logs_v1", JSON.stringify(logs));
      localStorage.setItem("viajar_docs_v1", JSON.stringify(docs));
      localStorage.setItem("viajar_clean_v1", JSON.stringify(checkedClean));
    } catch {
      // ignore storage issues
    }
  }, [services, logs, docs, checkedClean]);

  function saveOdo(next: number) {
    const clean = Math.max(0, Math.round(next));
    setOdoKm(clean);
    try {
      localStorage.setItem("rutarg_odo_km", clean.toFixed(1));
    } catch {
      // ignore
    }
  }

  async function persistOdoToCloud() {
    if (!activeMoto) return;
    setSavingKm(true);
    try {
      await fetch(`/api/motos/${activeMoto.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ odometerKm: odoKm }),
      });
    } finally {
      setSavingKm(false);
    }
  }

  function applyEstimatedConsumption(nextCc: number, nextYear: number, nextCyl: number) {
    setCalcCc(nextCc);
    setCalcYear(nextYear);
    setCalcCylinders(nextCyl);
    setKmPerLiter(estimateKmPerLiter(nextCc, nextYear, nextCyl));
  }

  function markServiceDone(item: ServiceItem) {
    setServices((prev) =>
      prev.map((s) => (s.id === item.id ? { ...s, lastDoneKm: odoKm } : s))
    );
    const entry: LogEntry = {
      id: `log-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      km: odoKm,
      task: item.label,
      shop: isLoggedIn ? "Marcado desde plan" : "Demo",
      costArs: 0,
    };
    setLogs((prev) => [entry, ...prev]);
  }

  function addLogEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!newTask.trim()) return;
    const entry: LogEntry = {
      id: `log-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      km: odoKm,
      task: newTask.trim(),
      shop: newShop.trim() || "Mantenimiento propio",
      costArs: Math.max(0, Math.round(Number(newCost) || 0)),
    };
    setLogs((prev) => [entry, ...prev]);
    setNewTask("");
    setNewShop("");
    setNewCost("");
  }

  function toggleClean(key: string) {
    setCheckedClean((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  }

  const totalSpent = useMemo(() => logs.reduce((acc, l) => acc + l.costArs, 0), [logs]);
  const overdueCount = useMemo(
    () => services.filter((s) => s.lastDoneKm + s.intervalKm - odoKm <= 0).length,
    [services, odoKm]
  );

  // Fuel math
  const autoEstimateKml = estimateKmPerLiter(calcCc, calcYear, calcCylinders);
  const litersNeeded = kmPerLiter > 0 ? tripKm / kmPerLiter : 0;
  const maxRangeKm = Math.round(tankLiters * kmPerLiter);
  const safeRangeKm = Math.round(maxRangeKm * 0.8);
  const stopsNeeded = safeRangeKm > 0 ? Math.max(0, Math.ceil(tripKm / safeRangeKm) - 1) : 0;
  const totalCostArs = Math.round(litersNeeded * fuelPrice);
  const totalGroupCost = totalCostArs * Math.max(1, ridersCount);

  return (
    <div className="maint-wrap">
      {/* Banner Demo vs Usuario logueado */}
      {!isLoggedIn ? (
        <div className="maint-demo-banner">
          <div>
            <strong>Modo vista previa (datos de ejemplo)</strong>
            <p>
              Iniciá sesión para registrar tu moto real, sincronizar los km aproximados desde el Odómetro TFT y calcular tu consumo real.
            </p>
          </div>
          <Link href="/ingresar?next=%2Fmantenimiento" className="button button-red button-small">
            Iniciar sesión <Icon name="arrow" size={15} />
          </Link>
        </div>
      ) : userMotos.length === 0 ? (
        <div className="maint-demo-banner">
          <div>
            <strong>Hola {userName?.split(" ")[0]}, todavía no registraste tu moto</strong>
            <p>
              Cargala en Mi Garage para que Mantenimiento y la Calculadora de nafta usen tus datos reales (cilindrada, año, tanque y km).
            </p>
          </div>
          <Link href="/mi-garage" className="button button-dark button-small">
            Registrar mi moto <Icon name="plus" size={15} />
          </Link>
        </div>
      ) : null}

      {/* Summary bar synced with Odometer */}
      <div className="maint-sync-bar">
        <div className="maint-sync-bike">
          <span className="maint-sync-icon">
            <Icon name="motorcycle" size={20} />
          </span>
          <div>
            <small>
              {isLoggedIn && activeMoto
                ? "MOTO REGISTRADA · KM APROX. DESDE ODÓMETRO TFT"
                : "DATOS DEMO · KM APROX. DESDE ODÓMETRO TFT"}
            </small>
            {userMotos.length > 1 ? (
              <select
                className="maint-bike-select"
                value={selectedMotoId}
                onChange={(e) => setSelectedMotoId(e.target.value)}
                aria-label="Seleccionar moto"
              >
                {userMotos.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.brand} {m.model} ({m.year})
                  </option>
                ))}
              </select>
            ) : (
              <strong>{bikeName}</strong>
            )}
          </div>
        </div>

        <div className="maint-odo-control">
          <label htmlFor="maint-odo-input">Odómetro (km)</label>
          <input
            id="maint-odo-input"
            type="number"
            min="0"
            value={odoKm}
            onChange={(e) => saveOdo(Number(e.target.value) || 0)}
          />
          {activeMoto && (
            <button
              type="button"
              className="button button-outline button-small maint-save-km-btn"
              onClick={persistOdoToCloud}
              disabled={savingKm}
            >
              {savingKm ? "Guardando…" : "Guardar km"}
            </button>
          )}
          <Link href="/odometro" className="button button-dark button-small">
            Abrir TFT <Icon name="arrowUp" size={14} />
          </Link>
        </div>

        <div className="maint-sync-alert">
          <span className={`maint-pill ${overdueCount > 0 ? "is-warn" : "is-ok"}`}>
            {overdueCount > 0
              ? `${overdueCount} tarea${overdueCount === 1 ? "" : "s"} vencida${overdueCount === 1 ? "" : "s"}`
              : "Moto al día"}
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="maint-tabs" role="tablist" aria-label="Secciones de mantenimiento">
        {(
          [
            { id: "service", label: "Plan por km" },
            { id: "bitacora", label: "Bitácora e historial" },
            { id: "limpieza", label: "Guía de limpieza" },
            { id: "papeles", label: "Papeles y VTV" },
            { id: "combustible", label: "Calculadora de nafta" },
          ] as Array<{ id: TabId; label: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`maint-tab ${tab === item.id ? "is-active" : ""}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: Service plan */}
      {tab === "service" && (
        <div className="maint-grid">
          {services.map((item) => {
            const elapsed = Math.max(0, odoKm - item.lastDoneKm);
            const remaining = item.lastDoneKm + item.intervalKm - odoKm;
            const pct = Math.min(100, Math.round((elapsed / item.intervalKm) * 100));
            const status =
              remaining <= 0 ? "danger" : remaining <= item.intervalKm * 0.2 ? "warn" : "ok";

            return (
              <article key={item.id} className={`maint-card is-${status}`}>
                <div className="maint-card-top">
                  <h3>{item.label}</h3>
                  <span className={`maint-status-badge status-${status}`}>
                    {remaining <= 0
                      ? `Vencido ${Math.abs(remaining)} km`
                      : `Faltan ${remaining} km`}
                  </span>
                </div>
                <p className="maint-card-note">{item.note}</p>
                <div className="maint-progress-track" aria-hidden="true">
                  <span
                    className={`maint-progress-fill fill-${status}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="maint-card-meta">
                  <span>Último: {item.lastDoneKm.toLocaleString("es-AR")} km</span>
                  <span>Cada {item.intervalKm.toLocaleString("es-AR")} km</span>
                </div>
                <button
                  type="button"
                  className="button button-outline button-small maint-done-btn"
                  onClick={() => markServiceDone(item)}
                >
                  <Icon name="check" size={14} /> Ya lo hice hoy ({odoKm.toLocaleString("es-AR")} km)
                </button>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 2: Bitácora */}
      {tab === "bitacora" && (
        <div className="maint-log-layout">
          <form className="maint-log-form" onSubmit={addLogEntry}>
            <span className="eyebrow">NUEVO REGISTRO</span>
            <h3>Sumar a tu bitácora</h3>
            <p>Ideal para llevar control real de gastos y mostrar historial el día que vendas la moto.</p>
            <div className="field">
              <label htmlFor="log-task">Trabajo / repuesto</label>
              <input
                id="log-task"
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Ej: Cambio de cubiertas o aceite"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="log-shop">Taller o producto</label>
              <input
                id="log-shop"
                value={newShop}
                onChange={(e) => setNewShop(e.target.value)}
                placeholder="Ej: Taller centro / Motul 7100"
              />
            </div>
            <div className="field">
              <label htmlFor="log-cost">Costo (ARS)</label>
              <input
                id="log-cost"
                type="number"
                min="0"
                value={newCost}
                onChange={(e) => setNewCost(e.target.value)}
                placeholder="0"
              />
            </div>
            <button type="submit" className="button button-red button-shimmer">
              Guardar en historial <Icon name="plus" size={16} />
            </button>
          </form>

          <div className="maint-log-list-card">
            <div className="maint-log-head">
              <div>
                <span className="eyebrow">HISTORIAL</span>
                <h3>{logs.length} registros guardados</h3>
              </div>
              <div className="maint-total-box">
                <small>TOTAL INVERTIDO</small>
                <strong>${totalSpent.toLocaleString("es-AR")}</strong>
              </div>
            </div>
            <div className="maint-log-rows">
              {logs.map((entry) => (
                <div className="maint-log-row" key={entry.id}>
                  <div>
                    <strong>{entry.task}</strong>
                    <small>
                      {entry.date} · {entry.km.toLocaleString("es-AR")} km · {entry.shop}
                    </small>
                  </div>
                  <div className="maint-log-right">
                    <span>
                      {entry.costArs > 0
                        ? `$${entry.costArs.toLocaleString("es-AR")}`
                        : "Sin costo"}
                    </span>
                    <button
                      type="button"
                      className="maint-del-btn"
                      aria-label={`Eliminar ${entry.task}`}
                      onClick={() => setLogs((prev) => prev.filter((l) => l.id !== entry.id))}
                    >
                      <Icon name="close" size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Limpieza */}
      {tab === "limpieza" && (
        <div className="maint-grid">
          {CLEANING_ZONES.map((zone) => (
            <article key={zone.id} className="maint-card">
              <h3>{zone.title}</h3>
              <div className="maint-avoid-box">
                <Icon name="alert" size={15} />
                <span>
                  <strong>Evitá:</strong> {zone.avoid}
                </span>
              </div>
              <div className="checklist-items">
                {zone.steps.map((step, i) => {
                  const key = `${zone.id}-${i}`;
                  const checked = checkedClean.includes(key);
                  return (
                    <label
                      key={key}
                      className={`checklist-item ${checked ? "is-checked" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleClean(key)}
                      />
                      <span className="custom-check">
                        <Icon name="check" size={14} />
                      </span>
                      <span>{step}</span>
                    </label>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* TAB 4: Papeles y VTV */}
      {tab === "papeles" && (
        <div className="maint-grid">
          {docs.map((doc) => {
            const st = docStatus(doc.dueDate);
            return (
              <article key={doc.id} className="maint-card">
                <div className="maint-card-top">
                  <h3>{doc.label}</h3>
                  <span className={`maint-status-badge ${st.cls}`}>{st.label}</span>
                </div>
                <p className="maint-card-note">{doc.note}</p>
                <div className="field">
                  <label htmlFor={`due-${doc.id}`}>Fecha de vencimiento</label>
                  <input
                    id={`due-${doc.id}`}
                    type="date"
                    value={doc.dueDate}
                    onChange={(e) =>
                      setDocs((prev) =>
                        prev.map((d) =>
                          d.id === doc.id ? { ...d, dueDate: e.target.value } : d
                        )
                      )
                    }
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* TAB 5: Calculadora de nafta inteligente */}
      {tab === "combustible" && (
        <div className="maint-fuel-layout">
          <div className="maint-fuel-inputs">
            <span className="eyebrow">ESTIMADOR INTELIGENTE DE RUTA</span>
            <h3>Calculadora de nafta y autonomía</h3>

            {/* Toggle: Mi moto vs Manual */}
            <div className="fuel-mode-toggle" role="tablist" aria-label="Modo de cálculo">
              {activeMoto && (
                <button
                  type="button"
                  role="tab"
                  aria-selected={fuelMode === "moto"}
                  className={`maint-tab ${fuelMode === "moto" ? "is-active" : ""}`}
                  onClick={() => setFuelMode("moto")}
                >
                  Usar mi moto
                </button>
              )}
              <button
                type="button"
                role="tab"
                aria-selected={fuelMode === "manual"}
                className={`maint-tab ${fuelMode === "manual" ? "is-active" : ""}`}
                onClick={() => setFuelMode("manual")}
              >
                Cálculo manual
              </button>
            </div>

            {fuelMode === "moto" && activeMoto && (
              <div className="fuel-selected-moto">
                <Icon name="motorcycle" size={18} />
                <div>
                  <strong>
                    {activeMoto.brand} {activeMoto.model} ({activeMoto.year})
                  </strong>
                  <small>
                    {activeMoto.displacementCc ?? calcCc} cc · Tanque {activeMoto.fuelTankL ?? tankLiters} L · {kmPerLiter} km/L
                  </small>
                </div>
                {userMotos.length > 1 && (
                  <select
                    value={selectedMotoId}
                    onChange={(e) => setSelectedMotoId(e.target.value)}
                    aria-label="Cambiar moto para calcular"
                  >
                    {userMotos.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.brand} {m.model}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}

            <div className="ride-form-grid">
              <div className="field">
                <label htmlFor="fuel-km">Distancia del viaje (km)</label>
                <input
                  id="fuel-km"
                  type="number"
                  min="1"
                  value={tripKm}
                  onChange={(e) => setTripKm(Number(e.target.value) || 0)}
                />
              </div>
              <div className="field">
                <label htmlFor="fuel-cc">Cilindrada (cc)</label>
                <input
                  id="fuel-cc"
                  type="number"
                  min="50"
                  max="2500"
                  step="50"
                  value={calcCc}
                  onChange={(e) =>
                    applyEstimatedConsumption(
                      Number(e.target.value) || 150,
                      calcYear,
                      calcCylinders
                    )
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="fuel-year">Año del vehículo</label>
                <input
                  id="fuel-year"
                  type="number"
                  min="1980"
                  max={new Date().getFullYear() + 1}
                  value={calcYear}
                  onChange={(e) =>
                    applyEstimatedConsumption(
                      calcCc,
                      Number(e.target.value) || 2024,
                      calcCylinders
                    )
                  }
                />
              </div>
              <div className="field">
                <label htmlFor="fuel-cyl">Cantidad de cilindros</label>
                <select
                  id="fuel-cyl"
                  value={calcCylinders}
                  onChange={(e) =>
                    applyEstimatedConsumption(calcCc, calcYear, Number(e.target.value) || 1)
                  }
                >
                  <option value={1}>1 cilindro (Monocilíndrica)</option>
                  <option value={2}>2 cilindros (Bicilíndrica)</option>
                  <option value={3}>3 cilindros (Tricilíndrica)</option>
                  <option value={4}>4 cilindros (Tetracilíndrica)</option>
                </select>
              </div>
              <div className="field">
                <label htmlFor="fuel-kml">
                  Consumo (km/L) <span>· Est. {autoEstimateKml}</span>
                </label>
                <input
                  id="fuel-kml"
                  type="number"
                  min="1"
                  step="0.5"
                  value={kmPerLiter}
                  onChange={(e) => setKmPerLiter(Number(e.target.value) || 1)}
                />
              </div>
              <div className="field">
                <label htmlFor="fuel-tank">Tanque (litros)</label>
                <input
                  id="fuel-tank"
                  type="number"
                  min="1"
                  step="0.5"
                  value={tankLiters}
                  onChange={(e) => setTankLiters(Number(e.target.value) || 1)}
                />
              </div>
              <div className="field">
                <label htmlFor="fuel-price">Precio nafta (ARS / L)</label>
                <input
                  id="fuel-price"
                  type="number"
                  min="0"
                  step="50"
                  value={fuelPrice}
                  onChange={(e) => setFuelPrice(Number(e.target.value) || 0)}
                />
              </div>
              <div className="field">
                <label htmlFor="fuel-riders">Motos en la salida</label>
                <input
                  id="fuel-riders"
                  type="number"
                  min="1"
                  max="100"
                  value={ridersCount}
                  onChange={(e) => setRidersCount(Math.max(1, Number(e.target.value) || 1))}
                />
              </div>
            </div>
          </div>

          <div className="maint-fuel-results">
            <span className="eyebrow">
              RESULTADO ESTIMADO · {calcCc} CC · {calcCylinders} CIL · {calcYear}
            </span>
            <div className="fuel-stat-grid">
              <div className="fuel-stat-box">
                <small>LITROS NECESARIOS</small>
                <strong>{litersNeeded.toFixed(1)} L</strong>
              </div>
              <div className="fuel-stat-box">
                <small>AUTONOMÍA SEGURA (80%)</small>
                <strong>{safeRangeKm} km</strong>
                <span className="fuel-sub">Máx teórico: {maxRangeKm} km</span>
              </div>
              <div className="fuel-stat-box">
                <small>PARADAS A CARGAR</small>
                <strong>
                  {stopsNeeded === 0
                    ? "Llega directo"
                    : `${stopsNeeded} parada${stopsNeeded === 1 ? "" : "s"}`}
                </strong>
              </div>
              <div className="fuel-stat-box is-accent">
                <small>COSTO POR MOTO</small>
                <strong>${totalCostArs.toLocaleString("es-AR")}</strong>
                {ridersCount > 1 && (
                  <span className="fuel-sub">
                    Total grupo ({ridersCount}): ${totalGroupCost.toLocaleString("es-AR")}
                  </span>
                )}
              </div>
            </div>
            <p className="fuel-formula-note">
              Estimación automática calculada según cilindrada, año y cantidad de cilindros. Podés ajustar los km/L manualmente si conocés tu consumo real.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
