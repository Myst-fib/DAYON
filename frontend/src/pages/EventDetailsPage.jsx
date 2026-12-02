import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getEvent } from "../api/events";
import { formatTimeRange } from "../lib/format";
import Availability from "../components/Availability";
import RegistrationForm from "../components/RegistrationForm";
import SplitLayout from "../components/SplitLayout";
import PanelLink from "../components/PanelLink";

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
        <div><dt>When</dt><dd>{formatTimeRange(event.startAt, event.endAt)}</dd></div>
        <div><dt>Where</dt><dd>{event.venue}</dd></div>
        <div><dt>Capacity</dt><dd>{event.capacity} attendees</dd></div>
      </dl>
      <div className="panel-foot"><Availability event={event} /></div>
    </>
  );

  return (
    <SplitLayout panel={panel} centered>
      {event.ended ? (
        <p className="card form-card">This event has ended.</p>
      ) : event.full ? (
        <p className="card form-card">This event is full.</p>
      ) : (
        <RegistrationForm eventId={event.id} />
      )}
    </SplitLayout>
  );
}