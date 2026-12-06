const TZ = "Asia/Manila";

export function formatDateTime(iso) {
  return new Date(iso).toLocaleString("en-PH", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: TZ,
  });
}

export function formatTimeRange(startIso, endIso) {
  const day = (iso) => new Date(iso).toLocaleDateString("en-PH", { timeZone: TZ });
  const time = (iso) =>
    new Date(iso).toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit", timeZone: TZ });
  const end = day(startIso) === day(endIso) ? time(endIso) : formatDateTime(endIso);
  return `${formatDateTime(startIso)} to ${end}`;
}

export function formatWeekdayTimes(startIso, endIso) {
  const time = (iso) =>
    new Date(iso).toLocaleTimeString("en-PH", { hour: "numeric", minute: "2-digit", timeZone: TZ });
  const weekday = new Date(startIso).toLocaleDateString("en-PH", { weekday: "short", timeZone: TZ });
  return `${weekday}, ${time(startIso)} to ${time(endIso)}`;
}

export function monthDay(iso) {
  const d = new Date(iso);
  return {
    month: d.toLocaleDateString("en-PH", { month: "short", timeZone: TZ }),
    day: d.toLocaleDateString("en-PH", { day: "numeric", timeZone: TZ }),
  };
}

export function manilaToIso(date, time) {
  return new Date(`${date}T${time}:00+08:00`).toISOString();
}

export function isoToManilaParts(iso) {
  const d = new Date(iso);
  return {
    date: d.toLocaleDateString("en-CA", { timeZone: TZ }),
    time: d.toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hour12: false }),
  };
}

/* Registration statuses */
export const STATUS_LABELS = {
  CONFIRMED: "Confirmed",
  WAITLISTED: "Waitlisted",
  CHECKED_IN: "Checked in",
  CANCELLED: "Cancelled",
};
export const STATUS_TONE = { CONFIRMED: "success", WAITLISTED: "warning", CHECKED_IN: "info", CANCELLED: "danger" };
export const STATUS_ICON = { CONFIRMED: "check-circle", WAITLISTED: "clock", CHECKED_IN: "user-check", CANCELLED: "x-circle" };

/* Badge for an event shown to attendees */
export function spotsBadge(e) {
  if (e.ended) return { tone: "neutral", icon: "clock", label: "Ended" };
  if (e.full) return { tone: "danger", icon: "x-circle", label: "Full" };
  const n = e.spotsLeft;
  const label = `${n} ${n === 1 ? "spot" : "spots"} left`;
  return n <= 5
    ? { tone: "orange", icon: "ticket", label: `Only ${label}` }
    : { tone: "mango", icon: "ticket", label };
}

/* Badge for an event shown to staff */
export function eventBadge(e, now = Date.now()) {
  if (new Date(e.endAt).getTime() <= now) return { tone: "neutral", icon: "clock", label: "Ended" };
  if (e.status === "DRAFT") return { tone: "neutral", icon: "edit", label: "Draft" };
  if (e.status === "CLOSED") return { tone: "dark", icon: "lock", label: "Closed" };
  if (e.registered >= e.capacity) return { tone: "danger", icon: "x-circle", label: "Full" };
  return { tone: "teal", icon: "check-circle", label: "Published" };
}