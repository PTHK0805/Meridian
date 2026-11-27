"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Maximize2,
  Minimize2,
  Moon,
  Pin,
  Plus,
  Sun,
  X,
} from "lucide-react";
import {
  cities,
  dateLabel,
  isNight,
  offsetLabel,
  timeParts,
  type City,
} from "@/lib/time";

const initialPrimary = cities[2];
const initialZones = [cities[0], cities[1], cities[3]];

export function ClockPreview() {
  const [now, setNow] = useState(() => new Date("2026-11-27T12:00:00Z"));
  const [primary, setPrimary] = useState<City>(initialPrimary);
  const [zones, setZones] = useState<City[]>(initialZones);
  const [compact, setCompact] = useState(false);
  const [pinned, setPinned] = useState(true);
  const [light, setLight] = useState(false);
  const [hour12, setHour12] = useState(false);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => setNow(new Date()));
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearInterval(timer);
    };
  }, []);

  const available = useMemo(
    () => cities.filter((city) => city.zone !== primary.zone && !zones.some((zone) => zone.zone === city.zone)),
    [primary, zones],
  );
  const primaryTime = timeParts(now, primary.zone, hour12);

  const promote = (city: City) => {
    setZones((current) => [primary, ...current.filter((zone) => zone.zone !== city.zone)]);
    setPrimary(city);
    setAdding(false);
  };

  const addCity = (city: City) => {
    setZones((current) => [...current, city]);
    setAdding(false);
  };

  if (compact) {
    return (
      <div className={`clock-compact${light ? " clock-compact--light" : ""}`}>
        <span className="clock-compact__time">
          {primaryTime.hour}:{primaryTime.minute}
          <small>{hour12 ? primaryTime.period : primaryTime.second}</small>
        </span>
        <button type="button" onClick={() => setCompact(false)} aria-label="Expand clock preview">
          <Maximize2 size={15} aria-hidden="true" />
        </button>
      </div>
    );
  }

  return (
    <div className={`clock-widget${light ? " clock-widget--light" : ""}`}>
      <div className="clock-widget__bar">
        <span className="clock-widget__brand">meridian</span>
        <div className="clock-widget__controls">
          <button
            type="button"
            className={pinned ? "is-active" : ""}
            onClick={() => setPinned((value) => !value)}
            aria-label={pinned ? "Unpin preview" : "Pin preview"}
            aria-pressed={pinned}
          >
            <Pin size={14} fill={pinned ? "currentColor" : "none"} aria-hidden="true" />
          </button>
          <button type="button" onClick={() => setCompact(true)} aria-label="Use compact clock preview">
            <Minimize2 size={14} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setLight((value) => !value)}
            aria-label={light ? "Use dark clock theme" : "Use light clock theme"}
          >
            {light ? <Moon size={14} aria-hidden="true" /> : <Sun size={14} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className="clock-widget__hero">
        <div className="clock-widget__meta">
          <span>{primary.name}</span>
          <span className="clock-widget__offset">{offsetLabel(now, primary.zone)}</span>
        </div>
        <div className="clock-widget__time" aria-live="off">
          <span>{primaryTime.hour}</span>
          <span className="clock-widget__colon">:</span>
          <span>{primaryTime.minute}</span>
          <span className="clock-widget__seconds">
            {hour12 ? primaryTime.period : primaryTime.second}
          </span>
        </div>
        <p>{dateLabel(now, primary.zone)}</p>
      </div>

      <div className="clock-widget__zones">
        {zones.map((city) => {
          const parts = timeParts(now, city.zone, hour12);
          const night = isNight(now, city.zone);
          return (
            <div className="clock-widget__zone" key={city.zone}>
              <button type="button" className="clock-widget__zone-main" onClick={() => promote(city)}>
                <span className="clock-widget__city">
                  <strong>{city.name}</strong>
                  <small>{offsetLabel(now, city.zone)}</small>
                </span>
                <span className="clock-widget__daynight" title={night ? "Night" : "Day"}>
                  {night ? <Moon size={13} aria-hidden="true" /> : <Sun size={13} aria-hidden="true" />}
                </span>
                <span className="clock-widget__zone-time">
                  {parts.hour}:{parts.minute}
                  <small>{hour12 ? parts.period : ""}</small>
                </span>
              </button>
              <button
                type="button"
                className="clock-widget__remove"
                onClick={() => setZones((current) => current.filter((zone) => zone.zone !== city.zone))}
                aria-label={`Remove ${city.name}`}
              >
                <X size={12} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>

      {adding && (
        <div className="clock-widget__add-panel">
          <div>
            <span>Add a city</span>
            <button type="button" onClick={() => setAdding(false)} aria-label="Close city picker">
              <X size={13} aria-hidden="true" />
            </button>
          </div>
          {available.length ? (
            available.map((city) => (
              <button type="button" key={city.zone} onClick={() => addCity(city)}>
                <span>{city.name}</span>
                <small>{city.country}</small>
              </button>
            ))
          ) : (
            <p>All preview cities are on your clock.</p>
          )}
        </div>
      )}

      <div className="clock-widget__footer">
        <button type="button" onClick={() => setAdding((value) => !value)} aria-expanded={adding}>
          {adding ? <X size={13} aria-hidden="true" /> : <Plus size={13} aria-hidden="true" />}
          {adding ? "Close" : "Add city"}
        </button>
        <button
          type="button"
          onClick={() => setHour12((value) => !value)}
          aria-label={`${hour12 ? "12h" : "24h"}: switch to ${hour12 ? "24-hour" : "12-hour"} time`}
        >
          {hour12 ? "12h" : "24h"}
        </button>
      </div>
    </div>
  );
}
