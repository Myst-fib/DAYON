import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { lookupTicket } from "../api/events";
import PanelLink from "../components/PanelLink";
import SplitLayout from "../components/SplitLayout";

export default function FindTicketPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ ticketCode: params.get("code") ?? "", email: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    try {
      const ticket = await lookupTicket(form.ticketCode.trim().toUpperCase(), form.email.trim());
      navigate(`/ticket/${ticket.ticketCode}`, { state: { ticket } });
    } catch (err) {
      const fields = err.fieldErrors ?? {};
      setFieldErrors(fields);
      if (Object.keys(fields).length === 0) setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const panel = (
    <div>
      <h1>Find your <span className="accent">ticket</span></h1>
      <p className="panel-lead">
        Enter your ticket code and the email you registered with. The code looks like DAYON-ABCD123456.
      </p>
    </div>
  );

  return (
    <SplitLayout panel={panel} action={<PanelLink to="/">All events</PanelLink>} centered>
      <form className="card form-card" onSubmit={handleSubmit} noValidate>
        <h2>Open your ticket</h2>
        <p className="form-sub">Your QR code appears on the next page.</p>
        {formError && <p className="alert" role="alert">{formError}</p>}

        <div className="field">
          <label className="label" htmlFor="ticketCode">Ticket code</label>
          <input id="ticketCode" name="ticketCode" className={`input${fieldErrors.ticketCode ? " invalid" : ""}`}
                 value={form.ticketCode} onChange={update} placeholder="DAYON-ABCD123456" autoComplete="off" />
          {fieldErrors.ticketCode && <p className="error-text" role="alert">{fieldErrors.ticketCode}</p>}
        </div>

        <div className="field">
          <label className="label" htmlFor="email">Email</label>
          <input id="email" name="email" type="email" className={`input${fieldErrors.email ? " invalid" : ""}`}
                 value={form.email} onChange={update} autoComplete="email" />
          {fieldErrors.email && <p className="error-text" role="alert">{fieldErrors.email}</p>}
        </div>

        <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
          {submitting ? "Looking up..." : "Open ticket"}
        </button>
      </form>
    </SplitLayout>
  );
}