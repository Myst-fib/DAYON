import { useEffect, useState } from "react";
import { getAuditLog } from "../api/staff";
import { getSession } from "../lib/auth";

const ACTIONS = {
  EVENT_CREATED: "Event created",
  EVENT_EDITED: "Event edited",
  REGISTRATION_CANCELLED: "Registration cancelled",
  WAITLIST_PROMOTED: "Waitlist promotion",
  CHECK_IN: "Check-in",
  UNDO_CHECK_IN: "Check-in undone",
};

function stamp(iso) {
  return new Date(iso).toLocaleString("en-PH", {
    timeZone: "Asia/Manila", month: "short", day: "numeric",
    hour: "numeric", minute: "2-digit", second: "2-digit",
  });
}

export default function AuditLogPage() {
  const isOrganizer = getSession()?.role === "ORGANIZER";
  const [action, setAction] = useState("");
  const [entries, setEntries] = useState(null);
  const [error, setError] = useState(null);
  const [reload, setReload] = useState(0);

  useEffect(() => {
    if (!isOrganizer) return;
    getAuditLog(action).then(setEntries).catch((e) => setError(e.message));
  }, [action, reload, isOrganizer]);

  if (!isOrganizer) return <p className="alert">Only organizers can view the audit log.</p>;
  if (error) return <p className="alert">{error}</p>;
  if (!entries) return <p className="notice">Loading audit log...</p>;

  return (
    <section>
      <h1 className="staff-title">Audit log</h1>
      <p className="staff-sub">Who did what, and when. Newest first, up to 200 entries.</p>

      <div className="toolbar filter-bar">
        <div>
          <label className="label" htmlFor="action">Show</label>
          <select id="action" className="input" value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="">All actions</option>
            {Object.entries(ACTIONS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-sm btn-secondary" onClick={() => setReload((n) => n + 1)}>
          Refresh
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="notice">Nothing has been logged yet.</p>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr><th>When</th><th>Who</th><th>Action</th><th>Details</th></tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id}>
                  <td className="nowrap">{stamp(e.createdAt)}</td>
                  <td><strong>{e.actor}</strong></td>
                  <td><span className="pill pill-teal">{ACTIONS[e.action] ?? e.action}</span></td>
                  <td>{e.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}