import { useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { logout } from "../api/staff";
import { clearSession, getSession } from "../lib/auth";
import logo from "../assets/dayon-logo.png";
import Icon from "./Icon";
import ConfirmModal from "./ConfirmModal";

const ROLES = { ORGANIZER: "Organizer", DOOR_STAFF: "Door staff" };

function tabIndex(path) {
  if (path.startsWith("/staff/dashboard")) return 1;
  if (path.startsWith("/staff/audit")) return 2;
  return 0;
}

export default function StaffLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const session = getSession();
  const isOrganizer = session?.role === "ORGANIZER";
  const [confirmOut, setConfirmOut] = useState(false);
  const [busy, setBusy] = useState(false);

  // Slide in from the right when moving to a later tab, from the left when moving back
  const index = tabIndex(location.pathname);
  const motion = useRef({ path: location.pathname, index, dir: "forward" });
  if (motion.current.path !== location.pathname) {
    motion.current = {
      path: location.pathname,
      index,
      dir: index >= motion.current.index ? "forward" : "back",
    };
  }

  async function handleSignOut() {
    setBusy(true);
    try { await logout(); } catch { /* the session is cleared below either way */ }
    clearSession();
    navigate("/staff/login", { replace: true });
  }

  return (
    <>
      <header className="staff-bar">
        <div className="staff-bar-inner">
          <Link to="/staff" className="staff-brand" aria-label="Dayon staff home">
            <img src={logo} alt="Dayon" className="staff-logo" />
          </Link>

          <nav className="staff-nav" aria-label="Staff">
            <NavLink to="/staff" className={() => (index === 0 ? "active" : "")}>
              <Icon name="calendar" size={18} /><span>Events</span>
            </NavLink>
            <NavLink to="/staff/dashboard">
              <Icon name="dashboard" size={18} /><span>Dashboard</span>
            </NavLink>
            {isOrganizer && (
              <NavLink to="/staff/audit">
                <Icon name="clipboard" size={18} /><span>Audit log</span>
              </NavLink>
            )}
          </nav>

          <div className="staff-user">
            <div className="staff-who">
              <strong>{session?.name}</strong>
              <span>{ROLES[session?.role] ?? "Staff"}</span>
            </div>
            <button type="button" className="btn btn-sm btn-ghost-light" onClick={() => setConfirmOut(true)}>
              <Icon name="logout" size={18} />Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="staff-main">
        <div key={location.pathname} className={`page-enter page-enter-${motion.current.dir}`}>
          <Outlet />
        </div>
      </main>

      <ConfirmModal
        open={confirmOut}
        tone="primary"
        icon="logout"
        title="Sign out?"
        confirmLabel="Sign out"
        cancelLabel="Stay signed in"
        busy={busy}
        onConfirm={handleSignOut}
        onCancel={() => setConfirmOut(false)}
      >
        You'll need to sign in again to check people in or see attendees.
      </ConfirmModal>
    </>
  );
}