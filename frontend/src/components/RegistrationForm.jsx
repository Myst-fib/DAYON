import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerForEvent } from "../api/events";

function cleanMobile(value) {
  let digits = value.replace(/\D/g, "");
  if (digits.startsWith("639")) digits = "0" + digits.slice(2); // +63 917... becomes 0917...
  return digits.slice(0, 11);
}

export default function RegistrationForm({ eventId, waitlist = false }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", mobile: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: name === "mobile" ? cleanMobile(value) : value });
  };

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    try {
      const ticket = await registerForEvent(eventId, { ...form, joinWaitlist: waitlist });
      navigate(`/ticket/${ticket.ticketCode}`, { state: { ticket } });
    } catch (err) {
      const fields = err.fieldErrors ?? {};
      setFieldErrors(fields);
      if (Object.keys(fields).length === 0) setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const field = (name, label, { hint, ...props } = {}) => (
    <div className="field">
      <label className="label" htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        className={`input${fieldErrors[name] ? " invalid" : ""}`}
        value={form[name]}
        onChange={update}
        aria-invalid={Boolean(fieldErrors[name])}
        {...props}
      />
      {fieldErrors[name]
        ? <p className="error-text" role="alert">{fieldErrors[name]}</p>
        : hint && <p className="hint">{hint}</p>}
    </div>
  );

  return (
    <form className="card form-card" onSubmit={handleSubmit} noValidate>
      <h2>{waitlist ? "Join the waitlist" : "Reserve your spot"}</h2>
      <p className="form-sub">
        {waitlist
          ? "This event is full. Join the waitlist and we'll confirm your spot if one opens."
          : "You'll get a QR ticket right after you register."}
      </p>
      {formError && <p className="alert" role="alert">{formError}</p>}
      {field("fullName", "Full name", { autoComplete: "name" })}
      {field("email", "Email", { type: "email", autoComplete: "email" })}
      {field("mobile", "Mobile number", {
        type: "tel",
        inputMode: "numeric",
        maxLength: 11,
        placeholder: "09xxxxxxxxx",
        autoComplete: "tel-national",
        hint: "11 digits, starting with 09",
      })}
      <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
        {submitting ? (waitlist ? "Joining..." : "Registering...") : (waitlist ? "Join the waitlist" : "Register")}
      </button>
    </form>
  );
}