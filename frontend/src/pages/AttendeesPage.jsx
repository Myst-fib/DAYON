import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getAttendees } from "../api/staff";
import { formatDateTime, STATUS_LABELS, statusClass } from "../lib/format";
import Icon from "../components/Icon";

export default function AttendeesPage() {
  const { eventId } = useParams();
  const [search, setSearch] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      getAttendees(eventId, search.trim()).then(setData).catch((e) => setError(e.message));
    }, 250);
    return () => clearTimeout(timer);
  }, [eventId, search]);

  if (error) return <p className="alert">{error}</p>;
  if (!data) return <p className="notice">Loading attendees...</p>;

  return (
    <section>
      <div className="staff-head">
        <Link to="/staff" className="btn btn-sm btn-secondary">All events</Link>
        <Link to={`/staff/events/${eventId}/check-in`} className="btn btn-sm btn-primary">Check in</Link>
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
      </div>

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
                <th>Registered at</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((r) => (
                <tr key={r.id}>
                  <td><strong>{r.fullName}</strong></td>
                  <td>{r.email}</td>
                  <td>{r.mobile}</td>
                  <td className="mono">{r.ticketCode}</td>
                  <td>{formatDateTime(r.registeredAt)}</td>
                  <td>
                    <span className={`pill ${statusClass(r.status)}`}>{STATUS_LABELS[r.status]}</span>
                    {r.checkedInAt && <p className="cell-note">{formatDateTime(r.checkedInAt)}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}