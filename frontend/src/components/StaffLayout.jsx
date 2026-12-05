import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { logout } from "../api/staff";
import { clearSession, getSession } from "../lib/auth";
import logo from "../assets/dayon-logo.png";

const ROLES = { ORGANIZER: "Organizer", DOOR_STAFF: "Door staff" };

export default function StaffLayout() {
  const navigate = useNavigate();
  const session = getSession();
  const isOrganizer = session?.role === "ORGANIZER";

  async function handleSignOut() {
    try { await logout(); } catch { /* the session is cleared below either way */ }
    clearSession();
    navigate("/staff/login", { replace: true });
  }

  return (
    <>
      <header className="staff-bar">
        <div className="staff-bar-inner">
          <Link to="/staff" aria-label="Dayon staff home">
            <img src={logo} alt="Dayon" className="staff-logo" />
          </Link>
          <nav className="staff-nav" aria-label="Staff">
            <NavLink to="/staff" end>Events</NavLink>
            <NavLink to="/staff/dashboard">Dashboard</NavLink>
            {isOrganizer && <NavLink to="/staff/audit">Audit log</NavLink>}
          </nav>
          <div className="staff-user">
            <span><strong>{session?.name}</strong> ({ROLES[session?.role] ?? "Staff"})</span>
            <button type="button" className="btn btn-sm btn-ghost-light" onClick={handleSignOut}>
              Sign out
            </button>
          </div>
        </div>
      </header>
      <main className="staff-main">
        <Outlet />
      </main>
    </>
  );
}