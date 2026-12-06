import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getEvents } from "../api/events";
import { getSession } from "../lib/auth";
import { formatDateTime } from "../lib/format";
import Availability from "../components/Availability";
import Icon from "../components/Icon";
import PanelLink from "../components/PanelLink";
import SplitLayout from "../components/SplitLayout";
import Steps from "../components/Steps";

export default function EventListPage() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const signedIn = Boolean(getSession());

  useEffect(() => {
    getEvents()
      .then(setEvents)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const action = (
    <PanelLink to={signedIn ? "/staff" : "/staff/login"} variant="light" icon={signedIn ? "dashboard" : "lock"}>
      {signedIn ? "Staff dashboard" : "Staff sign in"}
    </PanelLink>
  );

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

  return (
    <SplitLayout panel={panel} action={action}>
      <div className="content-inner">
        <div className="content-head">
          <h2 className="content-title">Upcoming events</h2>
          {!loading && !error && events.length > 0 && (
            <span className="content-sub">{events.length} {events.length === 1 ? "event" : "events"}</span>
          )}
        </div>

        {loading && <p className="notice">Loading events...</p>}
        {error && <p className="alert">{error}</p>}
        {!loading && !error && events.length === 0 && (
          <p className="notice">No events are open for registration right now. Check back soon.</p>
        )}

        <ul className="event-list">
          {events.map((e) => (
            <li key={e.id} className="event-card">
              <p className="event-date"><Icon name="calendar" size={16} />{formatDateTime(e.startAt)}</p>
              <h3>{e.title}</h3>
              <p className="event-venue"><Icon name="pin" size={16} />{e.venue}</p>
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