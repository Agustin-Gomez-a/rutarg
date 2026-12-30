"use client";

import { useEffect, useState } from "react";
import { Icon } from "@/components/icons";
import { PROVINCE_COORDS } from "@/data/rutas";

type WeatherState = {
  tempC: number;
  windKmh: number;
  gustsKmh: number;
  rainProb: number;
};

export function WeatherWidget({ province }: { province: string }) {
  const [weather, setWeather] = useState<WeatherState | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const coords = PROVINCE_COORDS[province] ?? PROVINCE_COORDS.Mendoza;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.lat}&longitude=${coords.lon}&current=temperature_2m,wind_speed_10m,wind_gusts_10m&hourly=precipitation_probability&forecast_days=1&timezone=auto`;

    fetch(url)
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("fail"))))
      .then((data) => {
        const current = data?.current;
        const probs: number[] = data?.hourly?.precipitation_probability ?? [];
        const maxProb = probs.length ? Math.max(...probs.slice(0, 12)) : 0;
        if (!current) throw new Error("missing");
        setWeather({
          tempC: Math.round(current.temperature_2m),
          windKmh: Math.round(current.wind_speed_10m),
          gustsKmh: Math.round(current.wind_gusts_10m),
          rainProb: Math.round(maxProb),
        });
      })
      .catch(() => setError(true));
  }, [province]);

  if (error) return null;

  return (
    <div className="route-info-box weather-box">
      <div className="weather-head">
        <span className="eyebrow">
          <Icon name="compass" size={14} /> CLIMA ACTUAL EN {province.toUpperCase()}
        </span>
        <span className="weather-live-tag">Open-Meteo</span>
      </div>
      {!weather ? (
        <p className="weather-loading">Consultando temperatura y viento…</p>
      ) : (
        <>
          <div className="weather-grid">
            <div>
              <small>Temperatura</small>
              <strong>{weather.tempC}°C</strong>
            </div>
            <div>
              <small>Viento</small>
              <strong>{weather.windKmh} km/h</strong>
            </div>
            <div>
              <small>Ráfagas</small>
              <strong className={weather.gustsKmh >= 35 ? "is-alert" : ""}>
                {weather.gustsKmh} km/h
              </strong>
            </div>
            <div>
              <small>Prob. lluvia</small>
              <strong className={weather.rainProb >= 40 ? "is-alert" : ""}>
                {weather.rainProb}%
              </strong>
            </div>
          </div>
          {(weather.gustsKmh >= 35 || weather.rainProb >= 40) && (
            <p className="weather-tip">
              <Icon name="alert" size={15} />
              <span>
                {weather.gustsKmh >= 35
                  ? "Atención a las ráfagas laterales en tramos abiertos o de altura."
                  : "Posibles lluvias hoy: revisá presión de cubiertas e impermeable."}
              </span>
            </p>
          )}
        </>
      )}
    </div>
  );
}
