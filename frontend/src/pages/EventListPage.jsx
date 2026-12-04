import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../api/events";
import { formatDateTime } from "../lib/format";
import Availability from "../components/Availability";
import SplitLayout from "../components/SplitLayout";
import Steps from "../components/Steps";
import PanelLink from "../components/PanelLink";
import { formatTimeRange } from "../lib/format";
import { getSession } from "../lib/auth";
import Icon from "../components/Icon";
const panel = (
  <>
    <div>
      <h1>Get your ticket. <span className="accent">Skip the line</span> at the door.</h1>
      <p className="panel-lead hide-sm">Event registration for Cebu's developer community.</p>
    </div>
    <Steps className="hide-sm" items={["Pick an event and register", "Save your QR ticket", "Show it at the door"]} />
    <div className="panel-foot">
      <PanelLink to="/find-ticket" variant="accent" icon="ticket">Find my ticket</PanelLink>
    </div>
  </>
);

export default function EventListPage() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);
  const signedIn = Boolean(getSession());
  return (
    <SplitLayout panel={panel}>
      <div className="content-inner">
                <div className="content-head">
          <h2 className="content-title">Upcoming events</h2>
          <Link to={signedIn ? "/staff" : "/staff/login"} className="btn btn-sm btn-secondary">
            <Icon name={signedIn ? "users" : "lock"} size={18} />
            {signedIn ? "Staff dashboard" : "Staff sign in"}
          </Link>
        </div>
        {loading && <p className="notice">Loading events...</p>}
        {error && <p className="alert">{error}</p>}
        {!loading && !error && events.length === 0 && (
          <p className="notice">No events are open for registration right now. Check back soon.</p>
        )}
        <ul className="event-list">
          {events.map((e) => (
            <li key={e.id} className="event-card">
                <p className="event-date">{formatTimeRange(e.startAt, e.endAt)}</p>
              <h3>{e.title}</h3>
              <p className="event-venue">{e.venue}</p>
              <div className="card-foot">
                <Availability event={e} />
                {e.ended ? (
                  <Link to={`/events/${e.id}`} className="text-link">View details</Link>
                ) : e.full ? (
                  <Link to={`/events/${e.id}`} className="btn btn-sm btn-secondary">Join waitlist</Link>
                ) : (
                  <Link to={`/events/${e.id}`} className="btn btn-primary">Register</Link>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </SplitLayout>
  );
}