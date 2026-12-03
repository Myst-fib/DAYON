import { Navigate, useLocation, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { formatDateTime, STATUS_LABELS, statusClass } from "../lib/format";
import SplitLayout from "../components/SplitLayout";
import Steps from "../components/Steps";
import PanelLink from "../components/PanelLink";

function headline(ticket, name) {
  const who = <span className="accent">{name}</span>;
  switch (ticket.status) {
    case "CHECKED_IN": return <>You're checked in, {who}.</>;
    case "WAITLISTED":
      return <>You are <span className="accent">#{ticket.waitlistPosition}</span> on the waitlist.</>;
    case "CANCELLED": return "This registration was cancelled.";
    default: return <>You're registered, {who}.</>;
  }
}

export default function TicketPage() {
  const { code } = useParams();
  const { state } = useLocation();
  const ticket = state?.ticket;

  if (!ticket) {
    return <Navigate to={`/find-ticket?code=${encodeURIComponent(code)}`} replace />;
  }

  const firstName = ticket.fullName.split(" ")[0];
  const active = ticket.status === "CONFIRMED" || ticket.status === "CHECKED_IN";
  const waitlisted = ticket.status === "WAITLISTED";

  const panel = (
    <>
      <div>
        <PanelLink to="/">All events</PanelLink>
        <h1>{headline(ticket, firstName)}</h1>
        {ticket.status === "CONFIRMED" && (
          <p className="panel-lead">Keep this page handy. Your QR code is your entry pass.</p>
        )}
        {waitlisted && (
          <p className="panel-lead">
            We'll confirm your spot if one opens. This ticket won't work at the door until then.
          </p>
        )}
      </div>
      {ticket.status === "CONFIRMED" && (
        <Steps className="hide-sm" items={[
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
              <QRCodeSVG value={ticket.ticketCode} size={180} fgColor="#0b2b2a" bgColor="#ffffff" level="M" />
            </div>
            <p className="ticket-code">{ticket.ticketCode}</p>
          </div>
        ) : waitlisted ? (
          <div className="ticket-qr">
            <p className="ticket-code">{ticket.ticketCode}</p>
            <p className="ticket-note">
              On the waitlist, not confirmed. Come back with your ticket code and email to check your position.
            </p>
          </div>
        ) : (
          <p className="ticket-note">This ticket can't be used for entry.</p>
        )}
      </article>
    </SplitLayout>
  );
}