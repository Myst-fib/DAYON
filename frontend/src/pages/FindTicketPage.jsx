import { useState } from "react";
import { useNavigate } from "react-router-dom";
import SplitLayout from "../components/SplitLayout";
import PanelLink from "../components/PanelLink";

export default function FindTicketPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const value = code.trim().toUpperCase();
    if (value) navigate(`/ticket/${encodeURIComponent(value)}`);
  }

  const panel = (
    <div>
      <PanelLink to="/">All events</PanelLink>
      <h1>Find your ticket</h1>
      <p className="panel-lead">
        Enter the ticket code from your registration. It looks like DAYON-ABCD1234.
      </p>
    </div>
  );

  return (
    <SplitLayout panel={panel} centered>
      <form className="card form-card" onSubmit={handleSubmit}>
        <h2>Open your ticket</h2>
        <p className="form-sub">Your QR code appears on the next page.</p>
        <div className="field">
          <label className="label" htmlFor="code">Ticket code</label>
          <input
            id="code"
            className="input"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="DAYON-ABCD1234"
            autoComplete="off"
          />
        </div>
        <button className="btn btn-primary btn-block" type="submit">Open ticket</button>
      </form>
    </SplitLayout>
  );
}