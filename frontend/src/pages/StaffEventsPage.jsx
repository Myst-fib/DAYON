import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStaffEvents } from "../api/staff";
import { getSession } from "../lib/auth";
import { formatTimeRange, formatWeekdayTimes, monthDay } from "../lib/format";
import Icon from "../components/Icon";

const STATUS_LABEL = { PUBLISHED: "Published", DRAFT: "Draft", CLOSED: "Closed" };
const pillLabel = (e) => (e.status === "PUBLISHED" && e.registered >= e.capacity ? "Full" : STATUS_LABEL[e.status]);

function NextEvent({ event: e, live, canEdit }) {
  const pct = Math.min(100, Math.round((e.registered / e.capacity) * 100));
  return (
    <article className="next-card">
      <div className="next-top">
        <span className="badge badge-soft">{live ? "Happening now" : "Up next"}</span>
        <div className="next-top-right">
          {canEdit && (
            <Link to={`/staff/events/${e.id}/edit`} className="btn btn-sm btn-outline-light">
              <Icon name="edit" size={16} />Edit
            </Link>
          )}
          <span className="badge badge-light">{pillLabel(e)}</span>
        </div>
      </div>

      <h2 className="next-title">{e.title}</h2>
      <p className="next-meta"><Icon name="calendar" />{formatTimeRange(e.startAt, e.endAt)}</p>
      <p className="next-meta"><Icon name="pin" />{e.venue}</p>

      <dl className="tiles">
        <div className="tile"><dt>Registered</dt><dd>{e.registered}</dd></div>
        <div className="tile"><dt>Capacity</dt><dd>{e.capacity}</dd></div>
        <div className="tile"><dt>Checked in</dt><dd>{e.checkedIn}</dd></div>
      </dl>
      <div className="meter" role="progressbar" aria-label="Registered spots"
           aria-valuemin={0} aria-valuemax={e.capacity} aria-valuenow={e.registered}>
        <span style={{ width: `${pct}%` }} />
      </div>

      <div className="next-actions">
        <Link to={`/staff/events/${e.id}/check-in`} className="btn btn-lg btn-soft">
          <Icon name="scan" size={22} />Start check in
        </Link>
        <Link to={`/staff/events/${e.id}/attendees`} className="btn btn-lg btn-outline-light">
          <Icon name="users" size={22} />Attendees
        </Link>
      </div>
    </article>
  );
}

function EventRow({ event: e, past, canEdit }) {
  const { month, day } = monthDay(e.startAt);
  return (
    <li className={`row-card${past ? " is-past" : ""}`}>
      <div className="date-chip"><span>{month}</span><strong>{day}</strong></div>

      <div className="row-body">
        <div className="row-title">
          <h3>{e.title}</h3>
          <span className="badge badge-solid">{past ? "Ended" : pillLabel(e)}</span>
        </div>
        <p className="row-meta">{formatWeekdayTimes(e.startAt, e.endAt)} · {e.venue}</p>
        <p className="row-count">
          <strong>{e.registered} of {e.capacity}</strong> registered, <strong>{e.checkedIn}</strong> checked in
        </p>
      </div>

      <div className="row-actions">
        <Link to={`/staff/events/${e.id}/attendees`} className="btn btn-sm btn-secondary">
          <Icon name="users" size={18} />Attendees
        </Link>
        {!past && (
          <Link to={`/staff/events/${e.id}/check-in`} className="btn btn-sm btn-secondary">
            <Icon name="user-check" size={18} />Check in
          </Link>
        )}
        {canEdit && (
          <Link to={`/staff/events/${e.id}/edit`} className="btn btn-sm btn-secondary">
            <Icon name="edit" size={18} />Edit
          </Link>
        )}
      </div>
    </li>
  );
}

export default function StaffEventsPage() {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState(null);
  const canEdit = getSession()?.role === "ORGANIZER";

  useEffect(() => {
    getStaffEvents().then(setEvents).catch((e) => setError(e.message));
  }, []);

  if (error) return <p className="alert">{error}</p>;
  if (!events) return <p className="notice">Loading events...</p>;

  const now = Date.now();
  const upcoming = events.filter((e) => new Date(e.endAt).getTime() > now);
  const past = events.filter((e) => new Date(e.endAt).getTime() <= now).reverse();
  const [next, ...later] = upcoming;
  const live = next && new Date(next.startAt).getTime() <= now;

  return (
    <section>
      <div className="staff-top">
        <div>
          <h1 className="staff-title">Events</h1>
          <p className="staff-sub">Choose an event to check people in or see the attendee list.</p>
        </div>
        {canEdit && (
          <Link to="/staff/events/new" className="btn btn-sm btn-primary">
            <Icon name="plus" size={18} />New event
          </Link>
        )}
      </div>

      {events.length === 0 && <p className="notice">No events yet.</p>}
      {next && <NextEvent event={next} live={live} canEdit={canEdit} />}

      {later.length > 0 && (
        <>
          <h2 className="group-label">Later</h2>
          <ul className="row-list">
            {later.map((e) => <EventRow key={e.id} event={e} canEdit={canEdit} />)}
          </ul>
        </>
      )}

      {past.length > 0 && (
        <>
          <h2 className="group-label">Past</h2>
          <ul className="row-list">
            {past.map((e) => <EventRow key={e.id} event={e} past canEdit={canEdit} />)}
          </ul>
        </>
      )}
    </section>
  );
}