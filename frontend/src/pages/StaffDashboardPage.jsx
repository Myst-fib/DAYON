import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getDashboard } from "../api/staff";
import { formatTimeRange } from "../lib/format";
import Icon from "../components/Icon";

const STATUS_LABEL = { PUBLISHED: "Published", DRAFT: "Draft", CLOSED: "Closed" };

function Stat({ label, value, note, muted }) {
  return (
    <div className={`dash-stat${muted ? " is-muted" : ""}`}>
      <dt>{label}</dt>
      <dd>{value}{note && <small className="dash-note">{note}</small>}</dd>
    </div>
  );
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
      <h1 className="staff-title">Dashboard</h1>
      <p className="staff-sub">Upcoming events and their numbers. Refreshes every 15 seconds.</p>

      {events.length === 0 && <p className="notice">No upcoming events.</p>}

      <ul className="dash-list">
        {events.map((e) => (
          <li key={e.id} className="dash-card">
            <div className="dash-head">
              <div>
                <h2>{e.title}</h2>
                <p className="dash-meta">{formatTimeRange(e.startAt, e.endAt)} · {e.venue}</p>
              </div>
              <span className={`pill ${e.status === "PUBLISHED" ? "pill-teal" : "pill-muted"}`}>
                {STATUS_LABEL[e.status]}
              </span>
            </div>

            <dl className="dash-grid">
              <Stat label="Capacity" value={e.capacity} />
              <Stat label="Confirmed" value={e.confirmed} />
              <Stat label="Checked in" value={e.checkedIn} />
              <Stat label="Waitlisted" value={e.waitlisted} />
              <Stat label="Cancelled" value={e.cancelled} />
              <Stat label="No-shows" value={e.noShows ?? "-"} muted={e.noShows == null}
                    note={e.noShows == null ? "Shown after the event starts" : null} />
            </dl>

            <div className="dash-actions">
              <Link to={`/staff/events/${e.id}/attendees`} className="btn btn-sm btn-secondary">
                <Icon name="users" size={18} />Attendees
              </Link>
              <Link to={`/staff/events/${e.id}/check-in`} className="btn btn-sm btn-secondary">
                <Icon name="user-check" size={18} />Check in
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <p className="dash-foot">
        Confirmed includes people already checked in. No-shows are confirmed people who haven't checked in yet.
      </p>
    </section>
  );
}