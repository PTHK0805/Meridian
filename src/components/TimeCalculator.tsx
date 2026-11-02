import { useMemo, useState } from "react";
import {
  cityLabel,
  clockParts,
  dayDelta,
  localZone,
  offsetLabel,
  searchZones,
  wallTimeInstant,
} from "../lib/timezones";
import { dayKey, todayKey } from "../lib/meetings";
import { CalendarIcon, ChevronDownIcon, ChevronLeftIcon, ClockIcon } from "./icons";
import { MonthGrid, partsFromKey, shortDateLabel } from "./MonthGrid";
import { TimePicker, formatTime } from "./TimePicker";

type OpenPicker = null | "date" | "time" | "source";

interface TimeCalculatorProps {
  heroZone: string;
  zones: string[];
  hour12: boolean;
  onClose: () => void;
}

function currentTime(timeZone: string): string {
  const parts = clockParts(timeZone, new Date(), false);
  return `${parts.hour}:${parts.minute}`;
}

export function TimeCalculator({ heroZone, zones, hour12, onClose }: TimeCalculatorProps) {
  const [sourceZone, setSourceZone] = useState(heroZone);
  const [date, setDate] = useState(() => todayKey(heroZone));
  const [time, setTime] = useState(() => currentTime(heroZone));
  const [open, setOpen] = useState<OpenPicker>(null);
  const [cursor, setCursor] = useState(() => {
    const [year, month] = partsFromKey(date);
    return { year, month };
  });
  const [sourceQuery, setSourceQuery] = useState("");
  const [targetQuery, setTargetQuery] = useState("");
  const [extraZones, setExtraZones] = useState<string[]>([]);

  const local = localZone();
  const instant = wallTimeInstant(date, time, sourceZone);
  const invalid = Number.isNaN(instant.getTime());

  const quickZones = useMemo(() => {
    const entries = [local, heroZone, ...zones, sourceZone].filter(Boolean);
    return [...new Set(entries)];
  }, [local, heroZone, zones, sourceZone]);

  const sourceResults = useMemo(() => {
    const query = sourceQuery.trim();
    return query ? searchZones(query, 12).slice(0, 6) : quickZones;
  }, [sourceQuery, quickZones]);

  const targets = useMemo(
    () => [...new Set([sourceZone, local, heroZone, ...zones, ...extraZones])],
    [sourceZone, local, heroZone, zones, extraZones],
  );

  const targetResults = useMemo(() => {
    const query = targetQuery.trim();
    if (!query) return [];
    const shown = new Set(targets);
    return searchZones(query, 20)
      .filter((zone) => !shown.has(zone))
      .slice(0, 6);
  }, [targetQuery, targets]);

  const resetNow = () => {
    setDate(todayKey(sourceZone));
    setTime(currentTime(sourceZone));
    setOpen(null);
  };

  const chooseSource = (zone: string) => {
    setSourceZone(zone);
    setSourceQuery("");
    setOpen(null);
  };

  const addTarget = (zone: string) => {
    setExtraZones((current) => [...new Set([...current, zone])]);
    setTargetQuery("");
  };

  return (
    <div className="calc">
      <div className="calc__header">
        <button type="button" className="icon-btn icon-btn--tiny" onClick={onClose} title="Back to the clock">
          <ChevronLeftIcon />
        </button>
        <span className="panel-hint">Time converter</span>
        <button type="button" className="calc__now" onClick={resetNow} title="Use the current time">
          Now
        </button>
      </div>

      <button
        type="button"
        className={`calc__source${open === "source" ? " calc__source--open" : ""}`}
        onClick={() => setOpen((current) => (current === "source" ? null : "source"))}
      >
        <span className="calc__source-label">From</span>
        <span className="calc__source-city">
          {cityLabel(sourceZone)}
          <ChevronDownIcon />
        </span>
        <span className="calc__source-offset">{offsetLabel(sourceZone, instant)}</span>
      </button>

      {open === "source" && (
        <div className="calc__picker">
          <input
            className="form__input"
            value={sourceQuery}
            onChange={(event) => setSourceQuery(event.currentTarget.value)}
            placeholder="Search any city…"
            autoFocus
          />
          <div className="form__zones">
            {sourceResults.length === 0 ? (
              <p className="form__hint">No city found.</p>
            ) : (
              sourceResults.map((zone) => (
                <button
                  key={zone}
                  type="button"
                  className={`form__zone-item${zone === sourceZone ? " form__zone-item--active" : ""}`}
                  onClick={() => chooseSource(zone)}
                >
                  <span>{cityLabel(zone)}</span>
                  <span className="form__zone-offset">{offsetLabel(zone, instant)}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}

      <div className="form__row">
        <button
          type="button"
          className={`form__field${open === "date" ? " form__field--open" : ""}`}
          onClick={() => setOpen((current) => (current === "date" ? null : "date"))}
        >
          <span className="form__field-value">{shortDateLabel(date)}</span>
          <span className="form__field-icon">
            <CalendarIcon size={14} />
          </span>
        </button>
        <button
          type="button"
          className={`form__field${open === "time" ? " form__field--open" : ""}`}
          onClick={() => setOpen((current) => (current === "time" ? null : "time"))}
        >
          <span className="form__field-value">{formatTime(time, hour12)}</span>
          <span className="form__field-icon">
            <ClockIcon />
          </span>
        </button>
      </div>

      {open === "date" && (
        <MonthGrid
          year={cursor.year}
          month={cursor.month}
          selected={date}
          today={todayKey(sourceZone)}
          onSelect={(next) => {
            setDate(next);
            setOpen(null);
          }}
          onMonthChange={(year, month) => setCursor({ year, month })}
        />
      )}

      {open === "time" && <TimePicker value={time} hour12={hour12} onChange={setTime} />}

      {invalid ? (
        <p className="form__hint">That date and time could not be read.</p>
      ) : (
        <div className="calc__results">
          {targets.map((zone) => {
            const parts = clockParts(zone, instant, hour12);
            const delta = dayDelta(zone, instant, sourceZone);
            return (
              <div key={zone} className={`calc__row${zone === sourceZone ? " calc__row--source" : ""}`}>
                <div className="calc__place">
                  <span className="calc__city">
                    {cityLabel(zone)}
                    {zone === sourceZone && <span className="calc__from">From</span>}
                  </span>
                  <span className="calc__offset">{offsetLabel(zone, instant)}</span>
                </div>
                <div className="calc__when">
                  <span className="calc__time">
                    {parts.hour}:{parts.minute}
                    {parts.dayPeriod && <em className="calc__period">{parts.dayPeriod}</em>}
                  </span>
                  <span className="calc__date">
                    {shortDateLabel(dayKey(instant, zone))}
                    {delta !== 0 && (
                      <span className={`calc__delta${delta > 0 ? " calc__delta--plus" : ""}`}>
                        {delta > 0 ? "+1" : "−1"}
                      </span>
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <input
        className="form__input"
        value={targetQuery}
        onChange={(event) => setTargetQuery(event.currentTarget.value)}
        placeholder="Compare another city…"
        aria-label="Compare another city"
      />
      {targetResults.length > 0 && (
        <div className="form__zones">
          {targetResults.map((zone) => (
            <button
              key={zone}
              type="button"
              className="form__zone-item"
              onClick={() => addTarget(zone)}
            >
              <span>{cityLabel(zone)}</span>
              <span className="form__zone-offset">{offsetLabel(zone, instant)}</span>
            </button>
          ))}
        </div>
      )}
      {!targetQuery && targets.length === 1 && (
        <p className="form__hint">Add a city above to compare it with the main clock.</p>
      )}
    </div>
  );
}
