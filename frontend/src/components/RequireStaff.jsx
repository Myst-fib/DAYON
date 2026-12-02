import { Navigate, Outlet, useLocation } from "react-router-dom";
import { getSession } from "../lib/auth";

export default function RequireStaff() {
  const location = useLocation();
  if (!getSession()) {
    return <Navigate to="/staff/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}