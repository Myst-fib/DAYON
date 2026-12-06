import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { login } from "../api/staff";
import { getSession, setSession } from "../lib/auth";
import Icon from "../components/Icon";
import PanelLink from "../components/PanelLink";
import SplitLayout from "../components/SplitLayout";

export default function StaffLoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", password: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (getSession()) return <Navigate to="/staff" replace />;

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setFieldErrors({});
    setFormError(null);
    try {
      const session = await login(form.username, form.password);
      setSession(session);
      navigate(location.state?.from ?? "/staff", { replace: true });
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
      <h1>Staff <span className="accent">sign in</span></h1>
      <p className="panel-lead hide-sm">Check people in at the door and see who registered.</p>
    </div>
  );

  return (
    <SplitLayout panel={panel} action={<PanelLink to="/">All events</PanelLink>} centered>
      <form className="card form-card" onSubmit={handleSubmit} noValidate>
        <span className="icon-chip lg tone-teal" style={{ marginBottom: "1rem" }}><Icon name="lock" size={24} /></span>
        <h2>Sign in</h2>
        <p className="form-sub">Use the account your organizer gave you.</p>
        {formError && <p className="alert" role="alert">{formError}</p>}

        <div className="field">
          <label className="label" htmlFor="username">Username</label>
          <input id="username" name="username" className={`input${fieldErrors.username ? " invalid" : ""}`}
                 value={form.username} onChange={update} autoComplete="username" autoCapitalize="none" />
          {fieldErrors.username && <p className="error-text" role="alert">{fieldErrors.username}</p>}
        </div>

        <div className="field">
          <label className="label" htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className={`input${fieldErrors.password ? " invalid" : ""}`}
                 value={form.password} onChange={update} autoComplete="current-password" />
          {fieldErrors.password && <p className="error-text" role="alert">{fieldErrors.password}</p>}
        </div>

        <button className="btn btn-primary btn-block" type="submit" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </SplitLayout>
  );
}