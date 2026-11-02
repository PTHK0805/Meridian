import { useEffect, useRef, useState } from "react";

const QUICK_MINUTES = [0, 15, 30, 45];

interface TimePickerProps {
  /** Wall time as 24h `HH:MM`. */
  value: string;
  hour12: boolean;
  onChange: (value: string) => void;
}

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

function displayHour(hour24: number, hour12: boolean): string {
  if (!hour12) return pad(hour24);
  return pad(hour24 % 12 === 0 ? 12 : hour24 % 12);
}

export function formatTime(value: string, hour12: boolean): string {
  const [hourText, minuteText] = value.split(":");
  const hour24 = Number(hourText);
  if (!hour12) return `${hourText.padStart(2, "0")}:${minuteText.padStart(2, "0")}`;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour = hour24 % 12 === 0 ? 12 : hour24 % 12;
  return `${String(hour).padStart(2, "0")}:${minuteText.padStart(2, "0")} ${period}`;
}

export function TimePicker({ value, hour12, onChange }: TimePickerProps) {
  const [hourText, setHourText] = useState(() => displayHour(Number(value.split(":")[0]), hour12));
  const [minuteText, setMinuteText] = useState(() => pad(Number(value.split(":")[1])));
  const lastValue = useRef(value);

  const [hour24, minute] = value.split(":").map(Number);
  const isPm = hour24 >= 12;
  const minHour = hour12 ? 1 : 0;
  const maxHour = hour12 ? 12 : 23;

  // Sync only changes that came from outside (Now, quick presets, parent reset).
  useEffect(() => {
    if (value === lastValue.current) return;
    lastValue.current = value;
    setHourText(displayHour(Number(value.split(":")[0]), hour12));
    setMinuteText(pad(Number(value.split(":")[1])));
  }, [value, hour12]);

  const emit = (nextHour: number, nextMinute: number, syncText = true) => {
    const next = `${pad(Math.min(23, Math.max(0, nextHour)))}:${pad(Math.min(59, Math.max(0, nextMinute)))}`;
    lastValue.current = next;
    onChange(next);
    if (syncText) {
      setHourText(displayHour(Number(next.split(":")[0]), hour12));
      setMinuteText(next.split(":")[1]);
    }
  };

  const handleHour = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 2);
    setHourText(digits);
    if (!digits) return;
    const parsed = Number(digits);
    if (parsed < minHour || parsed > maxHour) return;
    const nextHour = hour12 ? (parsed % 12) + (isPm ? 12 : 0) : parsed;
    emit(nextHour, minute, false);
  };

  const handleMinute = (raw: string) => {
    const digits = raw.replace(/\D/g, "").slice(0, 2);
    setMinuteText(digits);
    if (!digits) return;
    const parsed = Number(digits);
    if (parsed > 59) return;
    emit(hour24, parsed, false);
  };

  const restoreHour = () => setHourText(displayHour(hour24, hour12));
  const restoreMinute = () => setMinuteText(pad(minute));

  const stepHour = (delta: number) => {
    const next = (hour24 + delta + 24) % 24;
    emit(next, minute);
  };

  const stepMinute = (delta: number) => {
    const next = (minute + delta + 60) % 60;
    emit(hour24, next);
  };

  const setMeridiem = (pm: boolean) => {
    if (pm === isPm) return;
    emit((hour24 % 12) + (pm ? 12 : 0), minute);
  };

  return (
    <div className="time">
      <div className="time__entry">
        <input
          className="time__input"
          value={hourText}
          onChange={(event) => handleHour(event.currentTarget.value)}
          onBlur={restoreHour}
          onFocus={(event) => event.currentTarget.select()}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              stepHour(event.key === "ArrowUp" ? 1 : -1);
            } else if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
          inputMode="numeric"
          maxLength={2}
          autoComplete="off"
          title="Type a time or use the arrow keys"
          aria-label="Hour"
        />
        <span className="time__colon">:</span>
        <input
          className="time__input"
          value={minuteText}
          onChange={(event) => handleMinute(event.currentTarget.value)}
          onBlur={restoreMinute}
          onFocus={(event) => event.currentTarget.select()}
          onKeyDown={(event) => {
            if (event.key === "ArrowUp" || event.key === "ArrowDown") {
              event.preventDefault();
              stepMinute(event.key === "ArrowUp" ? 1 : -1);
            } else if (event.key === "Enter") {
              event.currentTarget.blur();
            }
          }}
          inputMode="numeric"
          maxLength={2}
          autoComplete="off"
          title="Type a time or use the arrow keys"
          aria-label="Minute"
        />

        {hour12 && (
          <div className="time__meridiem">
            <button
              type="button"
              className={`time__meridiem-btn${!isPm ? " time__meridiem-btn--active" : ""}`}
              onClick={() => setMeridiem(false)}
              aria-pressed={!isPm}
            >
              AM
            </button>
            <button
              type="button"
              className={`time__meridiem-btn${isPm ? " time__meridiem-btn--active" : ""}`}
              onClick={() => setMeridiem(true)}
              aria-pressed={isPm}
            >
              PM
            </button>
          </div>
        )}
      </div>

      <div className="time__quick">
        <span className="time__quick-label">Min</span>
        {QUICK_MINUTES.map((entry) => (
          <button
            key={entry}
            type="button"
            className={`time__quick-btn${minute === entry ? " time__quick-btn--active" : ""}`}
            onClick={() => emit(hour24, entry)}
          >
            :{pad(entry)}
          </button>
        ))}
      </div>
    </div>
  );
}
