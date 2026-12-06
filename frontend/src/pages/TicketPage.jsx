import { useEffect, useState } from "react";
import { Navigate, useLocation, useNavigate, useParams } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { cancelTicket, lookupTicket } from "../api/events";
import { formatDateTime, STATUS_ICON, STATUS_LABELS, STATUS_TONE } from "../lib/format";
import Badge from "../components/Badge";
import ConfirmModal from "../components/ConfirmModal";
import Icon from "../components/Icon";
import PanelLink from "../components/PanelLink";
import SplitLayout from "../components/SplitLayout";
import Steps from "../components/Steps";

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
  const navigate = useNavigate();

  const initial = state?.ticket;
  const [fresh, setFresh] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState(null);

  // Re-check the ticket when the page opens, so it never shows an out-of-date status
  useEffect(() => {
    if (!initial) return;
    lookupTicket(initial.ticketCode, initial.email).then(setFresh).catch(() => {});
  }, [initial]);

  const ticket = fresh ?? initial;
  if (!ticket) {
    return <Navigate to={`/find-ticket?code=${encodeURIComponent(code)}`} replace />;
  }

  const firstName = ticket.fullName.split(" ")[0];
  const active = ticket.status === "CONFIRMED" || ticket.status === "CHECKED_IN";
  const waitlisted = ticket.status === "WAITLISTED";
  const canCancel = ticket.status === "CONFIRMED" || waitlisted;

  async function handleCancel() {
    if (cancelling) return;
    setCancelling(true);
    setCancelError(null);
    try {
      const updated = await cancelTicket(ticket.ticketCode, ticket.email);
      setFresh(updated);
      setConfirming(false);
      // Replace the saved page state too, so a refresh cannot bring back the old ticket
      navigate(`/ticket/${updated.ticketCode}`, { replace: true, state: { ticket: updated } });
    } catch (err) {
      setCancelError(err.message);
    } finally {
      setCancelling(false);
    }
  }

  const panel = (
    <>
      <div>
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
    <SplitLayout panel={panel} action={<PanelLink to="/">All events</PanelLink>} centered>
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
          <Badge tone={STATUS_TONE[ticket.status]} icon={STATUS_ICON[ticket.status]}>
            {STATUS_LABELS[ticket.status]}
          </Badge>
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

      {canCancel && (
        <div className="cancel-box">
          <button type="button" className="btn btn-sm btn-danger-outline" onClick={() => setConfirming(true)}>
            <Icon name="x-circle" size={18} />{waitlisted ? "Leave the waitlist" : "Cancel registration"}
          </button>
        </div>
      )}

      <ConfirmModal
        open={confirming}
        tone="danger"
        icon="x-circle"
        title={waitlisted ? "Leave the waitlist?" : "Cancel this registration?"}
        confirmLabel={waitlisted ? "Yes, leave" : "Yes, cancel it"}
        cancelLabel="Keep my ticket"
        busy={cancelling}
        onConfirm={handleCancel}
        onCancel={() => { setConfirming(false); setCancelError(null); }}
      >
        {waitlisted ? "You'll lose your place in line." : "Your spot is given up and this ticket stops working."}
        {cancelError && <span className="error-text" role="alert" style={{ display: "block", marginTop: "0.6rem" }}>{cancelError}</span>}
      </ConfirmModal>
    </SplitLayout>
  );
}