import { api, download } from "./client";

export const login = (username, password) =>
  api("/api/auth/login", { method: "POST", body: { username, password } });
export const logout = () => api("/api/staff/logout", { method: "POST" });
export const getStaffEvents = () => api("/api/staff/events");
export const getAttendees = (eventId, search = "") =>
  api(`/api/staff/events/${eventId}/registrations${search ? `?search=${encodeURIComponent(search)}` : ""}`);
export const checkIn = (eventId, ticketCode) =>
  api(`/api/staff/events/${eventId}/check-in`, { method: "POST", body: { ticketCode } });
export const getStaffEvent = (id) => api(`/api/staff/events/${id}`);
export const createEvent = (data) => api("/api/staff/events", { method: "POST", body: data });
export const updateEvent = (id, data) => api(`/api/staff/events/${id}`, { method: "PUT", body: data });
export const promoteNext = (eventId) =>
  api(`/api/staff/events/${eventId}/waitlist/promote`, { method: "POST" });
export const cancelRegistration = (registrationId) =>
  api(`/api/staff/registrations/${registrationId}/cancel`, { method: "POST" });
export const getDashboard = () => api("/api/staff/dashboard");
export const exportAttendees = (eventId, title) => {
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return download(`/api/staff/events/${eventId}/export.csv`, `dayon-${slug}-attendees.csv`);
};
export const undoCheckIn = (registrationId) =>
  api(`/api/staff/registrations/${registrationId}/undo-check-in`, { method: "POST" });
export const getAuditLog = (action = "") =>
  api(`/api/staff/audit-log${action ? `?action=${encodeURIComponent(action)}` : ""}`);