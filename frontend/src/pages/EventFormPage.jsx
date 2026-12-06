import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { createEvent, getStaffEvent, updateEvent } from "../api/staff";
import { getSession } from "../lib/auth";
import { isoToManilaParts, manilaToIso } from "../lib/format";
import BackLink from "../components/BackLink";
import Icon from "../components/Icon";
import PageTitle from "../components/PageTitle";

const EMPTY = { title: "", description: "", venue: "", date: "", startTime: "", endTime: "", capacity: "", status: "DRAFT" };
const STATUS_HINT = {
  DRAFT: "Hidden from attendees.",
  PUBLISHED: "Visible to attendees and open for registration.",
  CLOSED: "Hidden from attendees and closed for registration.",
};

function Field({ id, label, error, hint, children }) {
  return (
    <div className="field">
      <label className="label" htmlFor={id}>{label}</label>
      {children}
      {error ? <p className="error-text" role="alert">{error}</p> : hint && <p className="hint">{hint}</p>}
    </div>
  );
}

export default function EventFormPage() {
  const { eventId } = useParams();
  const editing = Boolean(eventId);
  const navigate = useNavigate();
  const isOrganizer = getSession()?.role === "ORGANIZER";

  const [form, setForm] = useState(EMPTY);
  const [registered, setRegistered] = useState(0);
  const [loading, setLoading] = useState(editing);
  const [loadError, setLoadError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing || !isOrganizer) return;
    getStaffEvent(eventId)
      .then((e) => {
        const start = isoToManilaParts(e.startAt);
        const end = isoToManilaParts(e.endAt);
        setForm({
          title: e.title, description: e.description ?? "", venue: e.venue,
          date: start.date, startTime: start.time, endTime: end.time,
          capacity: String(e.capacity), status: e.status,
        });
        setRegistered(e.registered);
      })
      .catch((err) => setLoadError(err.message))
      .finally(() => setLoading(false));
  }, [editing, eventId, isOrganizer]);

  const set = (name) => (e) => setForm({ ...form, [name]: e.target.value });
  const cls = (...names) => `input${names.some((n) => fieldErrors[n]) ? " invalid" : ""}`;
  const err = (...names) => names.map((n) => fieldErrors[n]).find(Boolean);

  async function handleSubmit(e) {
    e.preventDefault();
    if (saving) return;
    setFieldErrors({});
    setFormError(null);

    const missing = {};
    if (!form.date) missing.date = "Choose a date.";
    if (!form.startTime) missing.startTime = "Choose a start time.";
    if (!form.endTime) missing.endTime = "Choose an end time.";
    if (Object.keys(missing).length) { setFieldErrors(missing); return; }

    setSaving(true);
    const payload = {
      title: form.title,
      description: form.description,
      venue: form.venue,
      startAt: manilaToIso(form.date, form.startTime),
      endAt: manilaToIso(form.date, form.endTime),
      capacity: form.capacity === "" ? null : Number(form.capacity),
      status: form.status,
    };
    try {
      if (editing) await updateEvent(eventId, payload);
      else await createEvent(payload);
      navigate("/staff");
    } catch (error) {
      const fields = error.fieldErrors ?? {};
      setFieldErrors(fields);
      if (Object.keys(fields).length === 0) setFormError(error.message);
    } finally {
      setSaving(false);
    }
  }

  const back = <div className="crumbs"><BackLink to="/staff">All events</BackLink></div>;

  if (!isOrganizer) {
    return <section>{back}<p className="alert">Only organizers can create or edit events.</p></section>;
  }
  if (loading) return <p className="notice">Loading event...</p>;
  if (loadError) return <section>{back}<p className="alert">{loadError}</p></section>;

  return (
    <section className="staff-form">
      {back}
      <PageTitle icon={editing ? "edit" : "plus"} title={editing ? "Edit event" : "New event"}
                 sub={editing ? "Changes are recorded in the audit log." : "Create a draft, then publish it when it's ready."} />

      <form className="card" onSubmit={handleSubmit} noValidate>
        {formError && <p className="alert" role="alert">{formError}</p>}

        <Field id="title" label="Title" error={err("title")}>
          <input id="title" className={cls("title")} value={form.title} onChange={set("title")} />
        </Field>

        <Field id="description" label="Description" error={err("description")}>
          <textarea id="description" className={cls("description")} value={form.description} onChange={set("description")} />
        </Field>

        <Field id="venue" label="Venue" error={err("venue")}>
          <input id="venue" className={cls("venue")} value={form.venue} onChange={set("venue")} />
        </Field>

        <div className="form-row">
          <Field id="date" label="Date" error={err("date", "startAt")}>
            <input id="date" type="date" className={cls("date", "startAt")} value={form.date} onChange={set("date")} />
          </Field>
          <Field id="startTime" label="Start time" error={err("startTime")}>
            <input id="startTime" type="time" className={cls("startTime")} value={form.startTime} onChange={set("startTime")} />
          </Field>
          <Field id="endTime" label="End time" error={err("endTime", "endAt")}>
            <input id="endTime" type="time" className={cls("endTime", "endAt")} value={form.endTime} onChange={set("endTime")} />
          </Field>
        </div>

        <Field id="capacity" label="Capacity" error={err("capacity")}
               hint={editing ? `${registered} registered so far. Capacity can't go below this.` : undefined}>
          <input id="capacity" type="number" min="1" inputMode="numeric" className={cls("capacity")}
                 value={form.capacity} onChange={set("capacity")} />
        </Field>

        <Field id="status" label="Status" error={err("status")} hint={STATUS_HINT[form.status]}>
          <select id="status" className={cls("status")} value={form.status} onChange={set("status")}>
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="CLOSED">Closed</option>
          </select>
        </Field>

        <div className="form-actions">
          <button className="btn btn-primary" type="submit" disabled={saving}>
            <Icon name="check-circle" size={20} />{saving ? "Saving..." : "Save event"}
          </button>
          <Link to="/staff" className="btn btn-secondary">Cancel</Link>
        </div>
      </form>
    </section>
  );
}