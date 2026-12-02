export default function Availability({ event }) {
  if (event.ended) return <span className="pill pill-muted">Ended</span>;
  if (event.full) return <span className="pill pill-muted">Full</span>;
  const n = event.spotsLeft;
  return <span className="pill pill-mango">{n} {n === 1 ? "spot" : "spots"} left</span>;
}