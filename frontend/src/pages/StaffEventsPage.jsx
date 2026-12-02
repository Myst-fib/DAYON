import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStaffEvents } from "../api/staff";
import { formatTimeRange } from "../lib/format";

const STATUS_LABEL = { PUBLISHED: "Published", DRAFT: "Draft", CLOSED: "Closed" };

export default function StaffEventsPage() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getStaffEvents().then(setEvents).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="alert">{error}</p>;
  if (!events) return <p className="notice">Loading events...</p>;

  return (
    <section>
      <h1 className="staff-title">Events</h1>
      <p className="staff-sub">Choose an event to check people in or see the attendee list.</p>

      <ul className="staff-grid">
        {events.map((e) => (
          <li key={e.id} className="event-card">
            <p className="event-date">{formatTimeRange(e.startAt, e.endAt)}</p>
            <h3>{e.title}</h3>
            <p className="event-venue">{e.venue}</p>
            <p className="event-counts">
              <strong>{e.registered} of {e.capacity}</strong> registered, <strong>{e.checkedIn}</strong> checked in
            </p>
            <div className="card-foot">
              <span className={`pill ${e.status === "PUBLISHED" ? "pill-teal" : "pill-muted"}`}>
                {STATUS_LABEL[e.status]}
              </span>
              <div className="actions">
                <Link to={`/staff/events/${e.id}/attendees`} className="btn btn-sm btn-secondary">Attendees</Link>
                <Link to={`/staff/events/${e.id}/check-in`} className="btn btn-sm btn-primary">Check in</Link>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}