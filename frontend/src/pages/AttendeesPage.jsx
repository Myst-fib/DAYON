import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { cancelRegistration, exportAttendees, getAttendees, promoteNext, undoCheckIn } from "../api/staff";
import { getSession } from "../lib/auth";
import { formatDateTime, STATUS_LABELS, statusClass } from "../lib/format";
import Icon from "../components/Icon";

export default function AttendeesPage() {
  const { eventId } = useParams();
  const isOrganizer = getSession()?.role === "ORGANIZER";

  const [search, setSearch] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);
  const [notice, setNotice] = useState(null);
  const [promoting, setPromoting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [confirmingId, setConfirmingId] = useState(null);
  const [cancellingId, setCancellingId] = useState(null);
  const [confirmingUndoId, setConfirmingUndoId] = useState(null);
  const [undoingId, setUndoingId] = useState(null);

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

  async function handleCancel(row) {
    if (cancellingId) return;
    setCancellingId(row.id);
    setNotice(null);
    try {
      await cancelRegistration(row.id);
      setNotice({ type: "success", text: `${row.fullName}'s registration was cancelled.` });
      setConfirmingId(null);
      setReload((n) => n + 1);
    } catch (err) {
      setNotice({ type: "error", text: err.message });
      setConfirmingId(null);
    } finally {
      setCancellingId(null);
    }
  }

  async function handleUndo(row) {
    if (undoingId) return;
    setUndoingId(row.id);
    setNotice(null);
    try {
      await undoCheckIn(row.id);
      setNotice({ type: "success", text: `${row.fullName}'s check-in was undone. The ticket can be checked in again.` });
      setConfirmingUndoId(null);
      setReload((n) => n + 1);
    } catch (err) {
      setNotice({ type: "error", text: err.message });
      setConfirmingUndoId(null);
    } finally {
      setUndoingId(null);
    }
  }

  async function handleExport() {
    if (exporting) return;
    setExporting(true);
    setNotice(null);
    try {
      await exportAttendees(eventId, data.title);
    } catch (err) {
      setNotice({ type: "error", text: err.message });
    } finally {
      setExporting(false);
    }
  }

  if (error) return <p className="alert">{error}</p>;
  if (!data) return <p className="notice">Loading attendees...</p>;

  const full = data.registered >= data.capacity;

  return (
    <section>
      <div className="staff-head">
        <Link to="/staff" className="btn btn-sm btn-secondary">All events</Link>
        <Link to={`/staff/events/${eventId}/check-in`} className="btn btn-sm btn-secondary">
          <Icon name="user-check" size={18} />Check in
        </Link>
        {isOrganizer && (
          <button type="button" className="btn btn-sm btn-secondary" onClick={handleExport} disabled={exporting}>
            <Icon name="download" size={18} />{exporting ? "Exporting..." : "Export CSV"}
          </button>
        )}
      </div>

      <h1 className="staff-title">{data.title}</h1>

      <div className="stats">
        <div className="stat">
          <p className="stat-value">{data.registered} / {data.capacity}</p>
          <p className="stat-label">Registered / capacity</p>
        </div>
        <div className="stat">
          <p className="stat-value">{data.checkedIn} / {data.registered}</p>
          <p className="stat-label">Checked in / registered</p>
        </div>
        <div className="stat">
          <p className="stat-value">{data.waitlisted}</p>
          <p className="stat-label">On the waitlist</p>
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
              <Icon name="user-check" size={18} />{promoting ? "Promoting..." : "Promote next"}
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
                    <td><strong>{r.fullName}</strong></td>
                    <td>{r.email}</td>
                    <td>{r.mobile}</td>
                    <td className="mono">{r.ticketCode}</td>
                    <td>{formatDateTime(r.registeredAt)}</td>
                    <td>
                      <span className={`pill ${statusClass(r.status)}`}>
                        {STATUS_LABELS[r.status]}{r.waitlistPosition ? ` #${r.waitlistPosition}` : ""}
                      </span>
                      {r.checkedInAt && <p className="cell-note">{formatDateTime(r.checkedInAt)}</p>}
                      {r.undoneAt && (
                        <p className="cell-note">Check-in undone by {r.undoneBy ?? "staff"}, {formatDateTime(r.undoneAt)}</p>
                      )}
                    </td>
                    <td className="col-actions">
                      {r.status === "CHECKED_IN" ? (
                        confirmingUndoId === r.id ? (
                          <span className="row-confirm">
                            Undo?
                            <button type="button" className="btn btn-sm btn-danger" disabled={undoingId === r.id}
                                    onClick={() => handleUndo(r)}>Yes</button>
                            <button type="button" className="btn btn-sm btn-secondary" onClick={() => setConfirmingUndoId(null)}>No</button>
                          </span>
                        ) : (
                          <button type="button" className="btn btn-sm btn-secondary" onClick={() => setConfirmingUndoId(r.id)}>
                            Undo check-in
                          </button>
                        )
                      ) : !cancellable ? (
                        <span className="muted">-</span>
                      ) : confirmingId === r.id ? (
                        <span className="row-confirm">
                          Cancel?
                          <button type="button" className="btn btn-sm btn-danger" disabled={cancellingId === r.id}
                                  onClick={() => handleCancel(r)}>Yes</button>
                          <button type="button" className="btn btn-sm btn-secondary" onClick={() => setConfirmingId(null)}>No</button>
                        </span>
                      ) : (
                        <button type="button" className="btn btn-sm btn-secondary" onClick={() => setConfirmingId(r.id)}>
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}