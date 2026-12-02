import { formatDateTime } from "../lib/format";

const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2.2, strokeLinecap: "round", strokeLinejoin: "round" };

const Check = () => (
  <svg aria-hidden="true" width="44" height="44" viewBox="0 0 24 24" {...stroke}>
    <circle cx="12" cy="12" r="10" /><path d="m8 12.5 3 3 5-6" />
  </svg>
);
const Warn = () => (
  <svg aria-hidden="true" width="44" height="44" viewBox="0 0 24 24" {...stroke}>
    <path d="M12 3 2 20h20Z" /><path d="M12 10v4M12 17.5v.01" />
  </svg>
);
const Cross = () => (
  <svg aria-hidden="true" width="44" height="44" viewBox="0 0 24 24" {...stroke}>
    <circle cx="12" cy="12" r="10" /><path d="m9 9 6 6M15 9l-6 6" />
  </svg>
);

const VARIANTS = {
  CHECKED_IN: { tone: "success", title: "Checked in", Icon: Check },
  ALREADY_CHECKED_IN: { tone: "warning", title: "Already checked in", Icon: Warn },
  INVALID: { tone: "danger", title: "Invalid ticket", Icon: Cross },
  WAITLISTED: { tone: "danger", title: "On waitlist \u2014 not confirmed", Icon: Cross },
  CANCELLED: { tone: "danger", title: "Cancelled", Icon: Cross },
  NOT_EVENT_DAY: { tone: "warning", title: "Not the event day", Icon: Warn },
};

export default function CheckInResult({ result }) {
  const { tone, title, Icon } = VARIANTS[result.result] ?? VARIANTS.INVALID;
  return (
    <div className={`result result-${tone}`}>
      <Icon />
      <div>
        <p className="result-title">{title}</p>
        {result.attendeeName && <p className="result-name">{result.attendeeName}</p>}
        {result.ticketCode && <p className="result-detail mono">{result.ticketCode}</p>}
        {result.result === "ALREADY_CHECKED_IN" && result.checkedInAt && (
          <p className="result-detail">First checked in {formatDateTime(result.checkedInAt)}</p>
        )}
        {result.result === "INVALID" && (
          <p className="result-detail">This code is not valid for this event.</p>
        )}
        {result.result === "NOT_EVENT_DAY" && <p className="result-detail">{result.message}</p>}
      </div>
    </div>
  );
}