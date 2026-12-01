import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getEvent } from "../api/events";

export default function EventDetailsPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getEvent(id).then(setEvent).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <p>Error: {error}</p>;
  if (!event) return <p>Loading...</p>;

  return (
    <main>
      <Link to="/">← All events</Link>
      <h1>{event.title}</h1>
      <p>{event.venue}</p>
      <p>{new Date(event.startAt).toLocaleString("en-PH", { timeZone: "Asia/Manila" })}</p>
      <p>{event.description}</p>
      <p>{event.full ? "Full" : `${event.spotsLeft} of ${event.capacity} spots left`}</p>
    </main>
  );
}