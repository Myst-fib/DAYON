import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { checkIn, getAttendees } from "../api/staff";
import BackLink from "../components/BackLink";
import CheckInResult from "../components/CheckInResult";
import Icon from "../components/Icon";
import PageTitle from "../components/PageTitle";
import { Link } from "react-router-dom";
import { useParams } from "react-router-dom";

// Loaded only when staff open this page, so attendees never download the scanner
const CameraScanner = lazy(() => import("../components/CameraScanner"));

const RESULT_MS = 2000;      // how long a camera result stays on screen
const SAME_CODE_MS = 5000;   // ignore the same code for this long, so a held ticket is not scanned again

const touchDevice = typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;

function buzz(result) {
  if (typeof navigator.vibrate !== "function") return;
  navigator.vibrate(result === "CHECKED_IN" ? 80 : [120, 60, 120]);
}

export default function CheckInPage() {
  const { eventId } = useParams();
  const [summary, setSummary] = useState(null);
  const [loadError, setLoadError] = useState(null);

  // Typed code
  const [code, setCode] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const inputRef = useRef(null);

  // Camera scans
  const [camResult, setCamResult] = useState(null);
  const [camError, setCamError] = useState(null);
  const lockRef = useRef(false);
  const lastRef = useRef({ code: "", at: 0 });
  const timerRef = useRef(null);

  const refresh = useCallback(() => getAttendees(eventId).then(setSummary), [eventId]);

  useEffect(() => {
    refresh().catch((e) => setLoadError(e.message));
    const timer = setInterval(() => refresh().catch(() => {}), 10000);
    return () => clearInterval(timer);
  }, [refresh]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  const handleScan = useCallback(async (text) => {
    const scanned = text.trim();
    if (!scanned || lockRef.current) return;
    const now = Date.now();
    if (lastRef.current.code === scanned && now - lastRef.current.at < SAME_CODE_MS) return;

    lockRef.current = true;
    lastRef.current = { code: scanned, at: now };
    setCamError(null);
    try {
      const res = await checkIn(eventId, scanned);
      setCamResult(res);
      buzz(res.result);
      refresh().catch(() => {});
    } catch (err) {
      setCamResult(null);
      setCamError(err.message);
    }
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setCamResult(null);
      setCamError(null);
      lockRef.current = false; // ready for the next scan
    }, RESULT_MS);
  }, [eventId, refresh]);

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
      if (!touchDevice) inputRef.current?.focus();
    }
  }

  if (loadError) return <p className="alert">{loadError}</p>;
  if (!summary) return <p className="notice">Loading...</p>;

  return (
    <section className="checkin">
      <div className="crumbs">
        <BackLink to="/staff">All events</BackLink>
        <Link to={`/staff/events/${eventId}/attendees`} className="btn btn-sm btn-secondary">
          <Icon name="users" size={18} />Attendee list
        </Link>
      </div>

      <PageTitle icon="scan" title={summary.title} sub="Check-in">
        <p className="counter" aria-live="polite">
          <strong>{summary.checkedIn} / {summary.registered}</strong> checked in
        </p>
      </PageTitle>

      <div className="card scan-card">
        <h2 className="card-title">Scan a QR code</h2>
        <div className="scan-stage">
          <Suspense fallback={<p className="muted">Loading scanner...</p>}>
            <CameraScanner onScan={handleScan} />
          </Suspense>
          {(camResult || camError) && (
            <div className="scan-overlay" role="status" aria-live="assertive">
              {camError ? <p className="alert">{camError}</p> : <CheckInResult result={camResult} />}
            </div>
          )}
        </div>
      </div>

      <form className="card checkin-card" onSubmit={handleSubmit}>
        <label className="label" htmlFor="code">Or type the ticket code</label>
        <input
          id="code"
          ref={inputRef}
          className="input input-code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="DAYON-ABCD123456"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          autoFocus={!touchDevice}
        />
        <button className="btn btn-dark btn-block" type="submit" disabled={busy}>
          <Icon name="user-check" size={20} />{busy ? "Checking..." : "Check in"}
        </button>
      </form>

      <div role="status" aria-live="polite">
        {error && <p className="alert">{error}</p>}
        {result && <CheckInResult result={result} />}
      </div>
    </section>
  );
}