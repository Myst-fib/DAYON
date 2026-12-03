export function formatDateTime(iso) {
  return new Date(iso).toLocaleString("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "Asia/Manila",
  });
}

export const STATUS_LABELS = {
  CONFIRMED: "Confirmed",
  WAITLISTED: "Waitlisted",
  CHECKED_IN: "Checked in",
  CANCELLED: "Cancelled",
};

export const statusClass = (status) => `status-${status.toLowerCase().replace("_", "-")}`;

export function formatTimeRange(startIso, endIso) {
  const tz = "Asia/Manila";
  const day = (iso) => new Date(iso).toLocaleDateString("en-PH", { timeZone: tz });
  const time = (iso) =>
    new Date(iso).toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit", timeZone: tz });
  const end = day(startIso) === day(endIso) ? time(endIso) : formatDateTime(endIso);
  return `${formatDateTime(startIso)} to ${end}`;
}
const TZ = "Asia/Manila";

export function monthDay(iso) {
  const d = new Date(iso);
  return {
    month: d.toLocaleDateString("en-PH", { month: "short", timeZone: TZ }),
    day: d.toLocaleDateString("en-PH", { day: "numeric", timeZone: TZ }),
  };
}

export function formatWeekdayTimes(startIso, endIso) {
  const time = (iso) =>
    new Date(iso).toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit", timeZone: TZ });
  const weekday = new Date(startIso).toLocaleDateString("en-PH", { weekday: "short", timeZone: TZ });
  return `${weekday}, ${time(startIso)} to ${time(endIso)}`;
}
export function manilaToIso(date, time) {
  return new Date(`${date}T${time}:00+08:00`).toISOString();
}

export function isoToManilaParts(iso) {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-CA", { timeZone: "Asia/Manila" }),
    time: d.toLocaleTimeString("en-GB", { timeZone: "Asia/Manila", hour: "2-digit", minute: "2-digit", hour12: false }),
  };
}