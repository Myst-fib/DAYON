import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { cancelRegistration, exportAttendees, getAttendees, promoteNext, undoCheckIn } from "../api/staff";
import { getSession } from "../lib/auth";
import { formatDateTime, STATUS_ICON, STATUS_LABELS, STATUS_TONE } from "../lib/format";
import BackLink from "../components/BackLink";
import Badge from "../components/Badge";
import ConfirmModal from "../components/ConfirmModal";
import Icon from "../components/Icon";
import PageTitle from "../components/PageTitle";

export default function AttendeesPage() {
  const { eventId } = useParams();
  const isOrganizer = getSession()?.role === "ORGANIZER";

  const [search, setSearch] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [notice, setNotice] = useState(null);
  const [promoting, setPromoting] = useState(false);
  const [modal, setModal] = useState(null); // { type: "cancel" | "undo" | "export", row? }
  const [working, setWorking] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      getAttendees(eventId, search.trim()).then(setData).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(timer);
  }, [eventId, search, reload]);

  async function handlePromote() {
    if (promoting) return;
    setPromoting(true);
    setNotice(null);
    try {
      const p = await promoteNext(eventId);
      setNotice({ type: "success", text: `${p.fullName} is now confirmed. Ticket ${p.ticketCode} works at the door.` });
      setReload((n) => n + 1);
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setPromoting(false);
    }
  }

  async function runModal() {
    if (!modal || working) return;
    setWorking(true);
    setNotice(null);
    try {
      if (modal.type === "cancel") {
        await cancelRegistration(modal.row.id);
        setNotice({ type: "success", text: `${modal.row.fullName}'s registration was cancelled.` });
        setReload((n) => n + 1);
      } else if (modal.type === "undo") {
        await undoCheckIn(modal.row.id);
        setNotice({ type: "success", text: `${modal.row.fullName}'s check-in was undone. The ticket can be checked in again.` });
        setReload((n) => n + 1);
      } else if (modal.type === "export") {
        await exportAttendees(eventId, data.title);
        setNotice({ type: "success", text: "The attendee list was downloaded as a CSV file." });
      }
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setWorking(false);
      setModal(null);
    }
  }

  if (error) return <p className="alert">{error}</p>;
  if (!data) return <p className="notice">Loading attendees...</p>;

  const full = data.registered >= data.capacity;
  const name = modal?.row?.fullName;
  const MODALS = {
    cancel: {
      tone: "danger", icon: "x-circle", title: "Cancel this registration?",
      confirm: "Yes, cancel it", keep: "Keep it",
      body: <><strong>{name}</strong>'s spot will be freed and their ticket will stop working.</>,
    },
    undo: {
      tone: "warning", icon: "undo", title: "Undo this check-in?",
      confirm: "Undo check-in", keep: "Keep checked in",
      body: <><strong>{name}</strong> goes back to Confirmed and can be scanned again. The undo is recorded in the audit log.</>,
    },
    export: {
      tone: "primary", icon: "download", title: "Export the attendee list?",
      confirm: "Download CSV", keep: "Not now",
      body: <>The file contains names, email addresses and mobile numbers. Share it carefully.</>,
    },
  };
  const m = modal ? MODALS[modal.type] : null;

  return (
    <section>
      <div className="crumbs">
        <BackLink to="/staff">All events</BackLink>
      </div>

      <PageTitle icon="users" title={data.title} sub="Attendee list">
        <Link to={`/staff/events/${eventId}/check-in`} className="btn btn-sm btn-secondary">
          <Icon name="user-check" size={18} />Check in
        </Link>
        {isOrganizer && (
          <button type="button" className="btn btn-sm btn-secondary" onClick={() => setModal({ type: "export" })}>
            <Icon name="download" size={18} />Export CSV
          </button>
        )}
      </PageTitle>

      <div className="stats">
        <div className="stat">
          <span className="icon-chip tone-teal"><Icon name="users" size={20} /></span>
          <div><p className="stat-value">{data.registered} / {data.capacity}</p><p className="stat-label">Registered / capacity</p></div>
        </div>
        <div className="stat">
          <span className="icon-chip tone-info"><Icon name="user-check" size={20} /></span>
          <div><p className="stat-value">{data.checkedIn} / {data.registered}</p><p className="stat-label">Checked in / registered</p></div>
        </div>
        <div className="stat">
          <span className="icon-chip tone-warning"><Icon name="clock" size={20} /></span>
          <div><p className="stat-value">{data.waitlisted}</p><p className="stat-label">On the waitlist</p></div>
        </div>
      </div>

      {data.waitlisted > 0 && (
        <div className="promote">
          <div>
            <strong>{data.waitlisted} on the waitlist</strong>
            <p className="muted">
              {!isOrganizer
                ? "Ask an organizer to promote someone when a spot opens."
                : full
                  ? "No free spot yet. Raise the capacity or cancel a registration to promote someone."
                  : "A spot is open. Promote the first person in line."}
            </p>
          </div>
          {isOrganizer && (
            <button type="button" className="btn btn-primary btn-sm" disabled={full || promoting} onClick={handlePromote}>
              <Icon name="user-plus" size={18} />{promoting ? "Promoting..." : "Promote next"}
            </button>
          )}
        </div>
      )}

      {notice && (
        <p className={notice.type === "success" ? "alert-success" : "alert"} role="status">{notice.text}</p>
      )}

      <div className="toolbar">
        <div className="search">
          <label className="label" htmlFor="search">Search by name or ticket code</label>
          <div className="search-box">
            <Icon name="search" size={18} />
            <input id="search" type="search" className="input" value={search}
                   onChange={(e) => setSearch(e.target.value)} placeholder="Name or ticket code" autoComplete="off" />
          </div>
        </div>
      </div>

      {data.rows.length === 0 ? (
        <p className="notice">{search ? "No registrations match your search." : "No registrations yet."}</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th><th>Email</th><th>Mobile</th><th>Ticket code</th>
                <th>Registered at</th><th>Status</th><th>Action</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r) => {
                const cancellable = isOrganizer && (r.status === "CONFIRMED" || r.status === "WAITLISTED");
                return (
                  <tr key={r.id}>
                    <td data-label="Name"><strong>{r.fullName}</strong></td>
                    <td data-label="Email">{r.email}</td>
                    <td data-label="Mobile">{r.mobile}</td>
                    <td data-label="Ticket code" className="mono">{r.ticketCode}</td>
                    <td data-label="Registered">{formatDateTime(r.registeredAt)}</td>
                    <td data-label="Status">
                      <div>
                        <Badge tone={STATUS_TONE[r.status]} icon={STATUS_ICON[r.status]}>
                          {STATUS_LABELS[r.status]}{r.waitlistPosition ? ` #${r.waitlistPosition}` : ""}
                        </Badge>
                        {r.checkedInAt && <p className="cell-note">{formatDateTime(r.checkedInAt)}</p>}
                        {r.undoneAt && (
                          <p className="cell-note">Check-in undone by {r.undoneBy ?? "staff"}, {formatDateTime(r.undoneAt)}</p>
                        )}
                      </div>
                    </td>
                    <td data-label="Action" className="col-actions">
                      {r.status === "CHECKED_IN" ? (
                        <button type="button" className="btn btn-sm btn-secondary" onClick={() => setModal({ type: "undo", row: r })}>
                          <Icon name="undo" size={16} />Undo check-in
                        </button>
                      ) : cancellable ? (
                        <button type="button" className="btn btn-sm btn-danger-outline" onClick={() => setModal({ type: "cancel", row: r })}>
                          <Icon name="x-circle" size={16} />Cancel
                        </button>
                      ) : (
                        <span className="muted">-</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={Boolean(m)}
        tone={m?.tone}
        icon={m?.icon}
        title={m?.title}
        confirmLabel={m?.confirm}
        cancelLabel={m?.keep}
        busy={working}
        onConfirm={runModal}
        onCancel={() => setModal(null)}
      >
        {m?.body}
      </ConfirmModal>
    </section>
  );
}