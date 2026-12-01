import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { getTicket } from "../api/events";

export default function TicketPage() {
  const { code } = useParams();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getTicket(code).then(setTicket).catch((e) => setError(e.message));
  }, [code]);

  if (error) return <p>Error: {error}</p>;
  if (!ticket) return <p>Loading ticket...</p>;

  return (
    <main>
      <h1>{ticket.eventTitle}</h1>
      <p>{ticket.fullName} · {ticket.status}</p>
      <QRCodeSVG value={ticket.qrToken} size={200} />
      <p>{ticket.ticketCode}</p>
    </main>
  );
}