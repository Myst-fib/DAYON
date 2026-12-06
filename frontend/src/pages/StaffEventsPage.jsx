import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getStaffEvents } from "../api/staff";
import { getSession } from "../lib/auth";
import { eventBadge, formatTimeRange, formatWeekdayTimes, monthDay } from "../lib/format";
import Badge from "../components/Badge";
import Icon from "../components/Icon";
import PageTitle from "../components/PageTitle";

function NextEvent({ event: e, live, canEdit }) {
  const state = eventBadge(e);
  const pct = Math.min(100, Math.round((e.registered / e.capacity) * 100));
  return (
    <article className="next-card">
      <div className="next-top">
        {live
          ? <Badge tone="live" dot>Happening now</Badge>
          : <Badge tone="glass" icon="clock">Up next</Badge>}
        <div className="next-top-right">
          {canEdit && (
            <Link to={`/staff/events/${e.id}/edit`} className="btn btn-sm btn-outline-light">
              <Icon name="edit" size={16} />Edit
            </Link>
          )}
          <Badge tone={state.tone} icon={state.icon}>{state.label}</Badge>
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
  const state = eventBadge(e);
  return (
    <li className={`row-card${past ? " is-past" : ""}`}>
      <div className="date-chip"><span>{month}</span><strong>{day}</strong></div>

      <div>
        <div className="row-title">
          <h3>{e.title}</h3>
          <Badge tone={state.tone} icon={state.icon}>{state.label}</Badge>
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
      <PageTitle icon="calendar" title="Events" sub="Choose an event to check people in or see the attendee list.">
        {canEdit && (
          <Link to="/staff/events/new" className="btn btn-sm btn-primary">
            <Icon name="plus" size={18} />New event
          </Link>
        )}
      </PageTitle>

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