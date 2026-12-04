import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { checkIn, getAttendees } from "../api/staff";
import CheckInResult from "../components/CheckInResult";

export default function CheckInPage() {
  const { eventId } = useParams();
  const [summary, setSummary] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  const refresh = useCallback(() => getAttendees(eventId).then(setSummary), [eventId]);

  useEffect(() => {
    refresh().catch((e) => setLoadError(e.message));
    const timer = setInterval(() => refresh().catch(() => {}), 10000);
    return () => clearInterval(timer);
  }, [refresh]);

  async function handleSubmit(e) {
    e.preventDefault();
    const value = code.trim();
    if (!value || busy) return;
    setBusy(true);
    setError(null);
    try {
      setResult(await checkIn(eventId, value));
      setCode("");
      refresh().catch(() => {});
    } catch (err) {
      setResult(null);
      setError(err.message);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  if (loadError) return <p className="alert">{loadError}</p>;
  if (!summary) return <p className="notice">Loading...</p>;

  return (
    <section className="checkin">
      <div className="staff-head">
        <Link to="/staff" className="btn btn-sm btn-secondary">All events</Link>
        <Link to={`/staff/events/${eventId}/attendees`} className="btn btn-sm btn-secondary">Attendee list</Link>
      </div>

      <h1 className="staff-title">{summary.title}</h1>
      <p className="counter" aria-live="polite">
        <strong>{summary.checkedIn} / {summary.registered}</strong> checked in
      </p>

      <form className="card checkin-card" onSubmit={handleSubmit}>
        <label className="label" htmlFor="code">Ticket code</label>
        <input
          id="code"
          ref={inputRef}
          className="input input-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="DAYON-ABCD1234"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          autoFocus
        />
        <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
          {busy ? "Checking..." : "Check in"}
        </button>
      </form>

      <div role="status" aria-live="polite">
        {error && <p className="alert">{error}</p>}
        {result && <CheckInResult result={result} />}
      </div>
    </section>
  );
}