"use client";

import { useMemo, useState } from "react";
import { ArrowRight, Clock3, RotateCcw } from "lucide-react";
import {
  cities,
  currentTimeInZone,
  offsetLabel,
  shortDateLabel,
  timeParts,
  todayInZone,
  wallTimeInstant,
} from "@/lib/time";

const comparedCities = cities.slice(0, 5);

export function TimeConverter() {
  const [sourceZone, setSourceZone] = useState("Europe/London");
  const [date, setDate] = useState("2026-12-03");
  const [time, setTime] = useState("15:00");
  const [hour12, setHour12] = useState(false);

  const instant = useMemo(() => wallTimeInstant(date, time, sourceZone), [date, time, sourceZone]);
  const valid = !Number.isNaN(instant.getTime());

  const useNow = () => {
    setDate(todayInZone(sourceZone));
    setTime(currentTimeInZone(sourceZone));
  };

  return (
    <div className="converter" id="converter">
      <div className="converter__controls">
        <div className="converter__controls-head">
          <span className="converter__title"><Clock3 size={17} aria-hidden="true" /> Time converter</span>
          <button type="button" className="text-button" onClick={useNow}>
            <RotateCcw size={13} aria-hidden="true" /> Now
          </button>
        </div>
        <label className="field">
          <span>From</span>
          <select
            value={sourceZone}
            onChange={(event) => {
              const zone = event.target.value;
              setSourceZone(zone);
              setDate(todayInZone(zone));
            }}
          >
            {cities.map((city) => (
              <option value={city.zone} key={city.zone}>{city.name} — {city.country}</option>
            ))}
          </select>
        </label>
        <div className="converter__input-row">
          <label className="field">
            <span>Date</span>
            <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
          </label>
          <label className="field">
            <span>Time</span>
            <input type="time" value={time} onChange={(event) => setTime(event.target.value)} />
          </label>
        </div>
        <p className="converter__hint">One time in, every other timezone out. Daylight saving is handled for you.</p>
        <div className="format-toggle" role="group" aria-label="Time format">
          <button
            type="button"
            className={!hour12 ? "is-selected" : ""}
            aria-pressed={!hour12}
            onClick={() => setHour12(false)}
          >24 hour</button>
          <button
            type="button"
            className={hour12 ? "is-selected" : ""}
            aria-pressed={hour12}
            onClick={() => setHour12(true)}
          >12 hour</button>
        </div>
      </div>

      <div className="converter__results" aria-live="polite">
        {valid ? comparedCities.map((city) => {
          const parts = timeParts(instant, city.zone, hour12);
          const source = city.zone === sourceZone;
          return (
            <div className={`converter__result${source ? " converter__result--source" : ""}`} key={city.zone}>
              <div className="converter__place">
                <span>{city.name}{source && <small>From</small>}</span>
                <small>{offsetLabel(instant, city.zone)}</small>
              </div>
              <div className="converter__when">
                <strong>{parts.hour}:{parts.minute}<small>{hour12 ? parts.period : ""}</small></strong>
                <span>{shortDateLabel(instant, city.zone)}</span>
              </div>
            </div>
          );
        }) : <p>Choose a valid date and time to see the conversion.</p>}
        <div className="converter__footnote">
          <span>Your local time</span>
          <ArrowRight size={15} aria-hidden="true" />
          <span>Their local time</span>
        </div>
      </div>
    </div>
  );
}
