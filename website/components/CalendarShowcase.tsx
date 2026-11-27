import { Bell, CalendarDays, Check, Cloud, Link2, Repeat2, Video } from "lucide-react";

const days = ["M", "T", "W", "T", "F", "S", "S"];
const dates = [
  { day: 30, muted: true }, { day: 1 }, { day: 2 }, { day: 3, selected: true, marked: true }, { day: 4 }, { day: 5 }, { day: 6 },
  { day: 7 }, { day: 8, marked: true }, { day: 9 }, { day: 10 }, { day: 11, marked: true }, { day: 12 }, { day: 13 },
  { day: 14 }, { day: 15 }, { day: 16 }, { day: 17, marked: true }, { day: 18 }, { day: 19 }, { day: 20 },
  { day: 21 }, { day: 22 }, { day: 23 }, { day: 24 }, { day: 25 }, { day: 26 }, { day: 27 },
  { day: 28 }, { day: 29 }, { day: 30 }, { day: 31 }, { day: 1, muted: true }, { day: 2, muted: true }, { day: 3, muted: true },
];

export function CalendarShowcase() {
  return (
    <div className="meeting-visual" aria-label="Preview of Meridian calendar and meeting reminder">
      <div className="calendar-card">
        <div className="calendar-card__header">
          <span><CalendarDays size={16} aria-hidden="true" /> Calendar</span>
          <span>December 2026</span>
        </div>
        <div className="calendar-card__week">
          {days.map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}
        </div>
        <div className="calendar-card__grid">
          {dates.map((date, index) => (
            <span
              key={`${date.day}-${index}`}
              className={`${date.muted ? "is-muted" : ""}${date.selected ? " is-selected" : ""}${date.marked ? " is-marked" : ""}`}
            >{date.day}</span>
          ))}
        </div>
        <div className="calendar-card__agenda">
          <div className="calendar-card__day">
            <span>Thursday</span><small>3 December</small>
          </div>
          <div className="agenda-item">
            <span className="agenda-item__time">15:00</span>
            <div>
              <strong><Repeat2 size={11} aria-hidden="true" /> Design sync</strong>
              <span>London GMT+0 <span>·</span> 21:30 your time</span>
            </div>
            <Video size={15} aria-label="Google Meet link" />
          </div>
          <div className="agenda-item">
            <span className="agenda-item__time">17:30</span>
            <div>
              <strong><Cloud size={11} aria-hidden="true" /> Weekly review</strong>
              <span>Google Calendar <span>·</span> GMT+0</span>
            </div>
            <Bell size={14} aria-label="Reminder enabled" />
          </div>
        </div>
        <div className="calendar-card__connected"><Check size={12} aria-hidden="true" /> Google Calendar connected</div>
      </div>

      <div className="reminder-card">
        <div className="reminder-card__icon"><Video size={20} aria-hidden="true" /></div>
        <div className="reminder-card__copy">
          <span>Starts in 5 minutes</span>
          <strong>Design sync</strong>
          <small><Link2 size={11} aria-hidden="true" /> Google Meet</small>
        </div>
        <span className="reminder-card__join">Join</span>
      </div>
      <p className="meeting-visual__caption"><Bell size={13} aria-hidden="true" /> Your own reminder window, even when Meridian is hidden.</p>
    </div>
  );
}
