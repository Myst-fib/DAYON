import { useEffect, useState } from "react";
import { getAuditLog } from "../api/staff";
import { getSession } from "../lib/auth";
import Badge from "../components/Badge";
import Icon from "../components/Icon";
import PageTitle from "../components/PageTitle";

const ACTIONS = {
  EVENT_CREATED: { label: "Event created", icon: "plus", tone: "teal" },
  EVENT_EDITED: { label: "Event edited", icon: "edit", tone: "info" },
  REGISTRATION_CANCELLED: { label: "Registration cancelled", icon: "x-circle", tone: "danger" },
  WAITLIST_PROMOTED: { label: "Waitlist promotion", icon: "user-plus", tone: "violet" },
  CHECK_IN: { label: "Check-in", icon: "check-circle", tone: "success" },
  UNDO_CHECK_IN: { label: "Check-in undone", icon: "undo", tone: "warning" },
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
      <PageTitle icon="clipboard" title="Audit log" sub="Who did what, and when. Newest first, up to 200 entries." />

      <div className="filter-bar">
        <div>
          <label className="label" htmlFor="action">Show</label>
          <select id="action" className="input" value={action} onChange={(e) => setAction(e.target.value)}>
            <option value="">All actions</option>
            {Object.entries(ACTIONS).map(([value, a]) => (
              <option key={value} value={value}>{a.label}</option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-sm btn-secondary" onClick={() => setReload((n) => n + 1)}>
          <Icon name="undo" size={18} />Refresh
        </button>
      </div>

      {entries.length === 0 ? (
        <p className="notice">Nothing has been logged yet.</p>
      ) : (
        <ul className="audit-list">
          {entries.map((e) => {
            const a = ACTIONS[e.action] ?? { label: e.action, icon: "clipboard", tone: "neutral" };
            return (
              <li key={e.id} className="audit-item">
                <span className={`icon-chip tone-${a.tone}`}><Icon name={a.icon} size={20} /></span>
                <div className="audit-main">
                  <div className="audit-top">
                    <Badge tone={a.tone} icon={a.icon}>{a.label}</Badge>
                    <span className="audit-who">{e.actor}</span>
                  </div>
                  <p className="audit-desc">{e.description}</p>
                </div>
                <time className="audit-when" dateTime={e.createdAt}>{stamp(e.createdAt)}</time>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}