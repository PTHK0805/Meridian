export type City = {
  name: string;
  country: string;
  zone: string;
};

export const cities: City[] = [
  { name: "London", country: "United Kingdom", zone: "Europe/London" },
  { name: "New York", country: "United States", zone: "America/New_York" },
  { name: "Yangon", country: "Myanmar", zone: "Asia/Yangon" },
  { name: "Tokyo", country: "Japan", zone: "Asia/Tokyo" },
  { name: "Sydney", country: "Australia", zone: "Australia/Sydney" },
  { name: "San Francisco", country: "United States", zone: "America/Los_Angeles" },
  { name: "Singapore", country: "Singapore", zone: "Asia/Singapore" },
  { name: "Berlin", country: "Germany", zone: "Europe/Berlin" },
];

export function timeParts(date: Date, zone: string, hour12 = false) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: hour12 ? "h12" : "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? "";
  return {
    hour: get("hour"),
    minute: get("minute"),
    second: get("second"),
    period: get("dayPeriod"),
  };
}

export function dateLabel(date: Date, zone: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function shortDateLabel(date: Date, zone: string) {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(date);
}

export function offsetLabel(date: Date, zone: string) {
  const value = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    timeZoneName: "longOffset",
  })
    .formatToParts(date)
    .find((part) => part.type === "timeZoneName")?.value;
  return value?.replace(/GMT([+-])0(\d:)/, "GMT$1$2").replace("GMT+00:00", "GMT+0") ?? "";
}

export function isNight(date: Date, zone: string) {
  const hour = Number(timeParts(date, zone).hour);
  return hour < 6 || hour >= 18;
}

function zonedParts(date: Date, zone: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);
  return {
    year: get("year"),
    month: get("month"),
    day: get("day"),
    hour: get("hour"),
    minute: get("minute"),
  };
}

/** Convert a wall-clock date in any IANA zone to an absolute instant, including DST offsets. */
export function wallTimeInstant(date: string, time: string, zone: string) {
  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) {
    return new Date(Number.NaN);
  }

  const target = Date.UTC(year, month - 1, day, hour, minute);
  let guess = target;
  for (let pass = 0; pass < 3; pass += 1) {
    const actual = zonedParts(new Date(guess), zone);
    const represented = Date.UTC(
      actual.year,
      actual.month - 1,
      actual.day,
      actual.hour,
      actual.minute,
    );
    guess += target - represented;
  }
  return new Date(guess);
}

export function todayInZone(zone: string) {
  const parts = zonedParts(new Date(), zone);
  return `${parts.year}-${String(parts.month).padStart(2, "0")}-${String(parts.day).padStart(2, "0")}`;
}

export function currentTimeInZone(zone: string) {
  const parts = timeParts(new Date(), zone);
  return `${parts.hour}:${parts.minute}`;
}
