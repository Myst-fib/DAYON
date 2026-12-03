import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getEvent } from "../api/events";
import { formatTimeRange } from "../lib/format";
import Availability from "../components/Availability";
import RegistrationForm from "../components/RegistrationForm";
import SplitLayout from "../components/SplitLayout";
import PanelLink from "../components/PanelLink";
import Icon from "../components/Icon";
export default function EventDetailsPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getEvent(id).then(setEvent).catch((e) => setError(e.message));
  }, [id]);

  if (error || !event) {
    return (
      <SplitLayout panel={<PanelLink to="/">All events</PanelLink>} centered>
        {error ? <p className="alert">{error}</p> : <p className="notice">Loading...</p>}
      </SplitLayout>
    );
  }

  const panel = (
    <>
      <div>
        <PanelLink to="/">All events</PanelLink>
        <h1>{event.title}</h1>
        {event.description && <p className="panel-lead">{event.description}</p>}
      </div>
      <dl className="facts">
        <div>
          <dt><span className="fact-icon"><Icon name="calendar" size={18} /></span><span className="fact-label">When</span></dt>
          <dd>{formatTimeRange(event.startAt, event.endAt)}</dd>
        </div>
        <div>
          <dt><span className="fact-icon"><Icon name="pin" size={18} /></span><span className="fact-label">Where</span></dt>
          <dd>{event.venue}</dd>
        </div>
        <div>
          <dt><span className="fact-icon"><Icon name="users" size={18} /></span><span className="fact-label">Capacity</span></dt>
          <dd>{event.capacity} attendees</dd>
        </div>
      </dl>
      <div className="panel-foot"><Availability event={event} /></div>
    </>
  );

  return (
    <SplitLayout panel={panel} centered>
      {event.ended ? (
        <div className="card form-card">
          <h2>Registration closed</h2>
          <p className="form-sub">This event has ended.</p>
          <button className="btn btn-primary btn-block" disabled>Ended</button>
        </div>
      ) : event.full ? (
        <>
          <div className="card form-card">
            <h2>Reserve your spot</h2>
            <p className="form-sub">This event is full.</p>
            <button className="btn btn-primary btn-block" disabled>Full</button>
          </div>
          <RegistrationForm eventId={event.id} waitlist />
        </>
      ) : (
        <RegistrationForm eventId={event.id} />
      )}
    </SplitLayout>
  );
}