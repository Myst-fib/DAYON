import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { getTicket } from "../api/events";
import { formatDateTime, STATUS_LABELS, statusClass } from "../lib/format";
import SplitLayout from "../components/SplitLayout";
import Steps from "../components/Steps";
import PanelLink from "../components/PanelLink";

function headline(status, name) {
  const who = <span className="accent">{name}</span>;
  switch (status) {
    case "CHECKED_IN": return <>You're checked in, {who}.</>;
    case "WAITLISTED": return <>You're on the waitlist, {who}.</>;
    case "CANCELLED": return "This registration was cancelled.";
    default: return <>You're registered, {who}.</>;
  }
}

export default function TicketPage() {
  const { code } = useParams();
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    getTicket(code).then(setTicket).catch((e) => setError(e.message));
  }, [code]);

  if (error || !ticket) {
    return (
      <SplitLayout panel={<PanelLink to="/find-ticket">Try another code</PanelLink>} centered>
        {error ? <p className="alert">{error}</p> : <p className="notice">Loading ticket...</p>}
      </SplitLayout>
    );
  }

  const firstName = ticket.fullName.split(" ")[0];
  const active = ticket.status === "CONFIRMED" || ticket.status === "CHECKED_IN";

  const panel = (
    <>
      <div>
        <PanelLink to="/">All events</PanelLink>
        <h1>{headline(ticket.status, firstName)}</h1>
        {ticket.status === "CONFIRMED" && (
          <p className="panel-lead">Keep this page handy. Your QR code is your entry pass.</p>
        )}
      </div>
      {ticket.status === "CONFIRMED" && (
        <Steps items={[
          "Screenshot or bookmark this ticket",
          "Arrive and open it on your phone",
          "Let staff scan the QR code",
        ]} />
      )}
    </>
  );

  return (
    <SplitLayout panel={panel} centered>
      <article className="ticket">
        <div className="ticket-head">
          <h2>{ticket.eventTitle}</h2>
          <p>{formatDateTime(ticket.startAt)}<br />{ticket.venue}</p>
        </div>
        <div className="ticket-person">
          <div>
            <p className="ticket-name">{ticket.fullName}</p>
            <p className="ticket-email">{ticket.email}</p>
          </div>
          <span className={`pill ${statusClass(ticket.status)}`}>{STATUS_LABELS[ticket.status]}</span>
        </div>
        <hr className="ticket-divider" />
        {active ? (
          <div className="ticket-qr">
            <div className="qr-frame">
              <QRCodeSVG value={ticket.qrToken} size={180} fgColor="#0b2b2a" bgColor="#ffffff" level="M" />
            </div>
            <p className="ticket-code">{ticket.ticketCode}</p>
          </div>
        ) : (
          <p className="ticket-note">This ticket can't be used for entry.</p>
        )}
      </article>
    </SplitLayout>
  );
}