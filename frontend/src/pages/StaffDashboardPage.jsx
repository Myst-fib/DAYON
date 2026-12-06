import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboard } from "../api/staff";
import { eventBadge, formatTimeRange } from "../lib/format";
import Badge from "../components/Badge";
import Icon from "../components/Icon";
import PageTitle from "../components/PageTitle";

function statsFor(e) {
  return [
    { label: "Capacity", value: e.capacity, icon: "users", tone: "teal" },
    { label: "Confirmed", value: e.confirmed, icon: "check-circle", tone: "success" },
    { label: "Checked in", value: e.checkedIn, icon: "user-check", tone: "info" },
    { label: "Waitlisted", value: e.waitlisted, icon: "clock", tone: "warning" },
    { label: "Cancelled", value: e.cancelled, icon: "x-circle", tone: "danger" },
    {
      label: "No-shows", value: e.noShows ?? "-", icon: "user-x", tone: "orange",
      note: e.noShows == null ? "Shown after the event starts" : null,
    },
  ];
}

export default function StaffDashboardPage() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const load = () => getDashboard().then(setEvents);
    load().catch((e) => setError(e.message));
    const timer = setInterval(() => load().catch(() => {}), 15000);
    return () => clearInterval(timer);
  }, []);

  if (error) return <p className="alert">{error}</p>;
  if (!events) return <p className="notice">Loading dashboard...</p>;

  return (
    <section>
      <PageTitle icon="dashboard" title="Dashboard" sub="Upcoming events and their numbers. Refreshes every 15 seconds." />

      {events.length === 0 && <p className="notice">No upcoming events.</p>}

      <ul className="dash-list">
        {events.map((e) => {
          const state = eventBadge(e);
          const pct = Math.min(100, Math.round((e.confirmed / e.capacity) * 100));
          return (
            <li key={e.id} className="dash-card">
              <div className="dash-head">
                <div>
                  <h2>{e.title}</h2>
                  <ul className="dash-meta">
                    <li><Icon name="calendar" size={16} />{formatTimeRange(e.startAt, e.endAt)}</li>
                    <li><Icon name="pin" size={16} />{e.venue}</li>
                  </ul>
                </div>
                <Badge tone={state.tone} icon={state.icon}>{state.label}</Badge>
              </div>

              <ul className="dash-grid">
                {statsFor(e).map((s) => (
                  <li key={s.label} className="dash-stat">
                    <span className={`icon-chip tone-${s.tone}`}><Icon name={s.icon} size={20} /></span>
                    <div>
                      <p className="dash-label">{s.label}</p>
                      <p className={`dash-value${s.value === "-" ? " is-empty" : ""}`}>{s.value}</p>
                      {s.note && <span className="dash-note">{s.note}</span>}
                    </div>
                  </li>
                ))}
              </ul>

              <div className="dash-bar">
                <div className="dash-bar-label"><span>Spots taken</span><span>{e.confirmed} of {e.capacity}</span></div>
                <div className="meter" role="progressbar" aria-label="Spots taken"
                     aria-valuemin={0} aria-valuemax={e.capacity} aria-valuenow={e.confirmed}>
                  <span style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div className="dash-actions">
                <Link to={`/staff/events/${e.id}/attendees`} className="btn btn-sm btn-secondary">
                  <Icon name="users" size={18} />Attendees
                </Link>
                <Link to={`/staff/events/${e.id}/check-in`} className="btn btn-sm btn-secondary">
                  <Icon name="user-check" size={18} />Check in
                </Link>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="dash-foot">
        Confirmed includes people already checked in. No-shows are confirmed people who haven't checked in yet.
      </p>
    </section>
  );
}