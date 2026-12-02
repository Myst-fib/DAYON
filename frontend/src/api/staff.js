import { api } from "./client";

export const login = (username, password) =>
  api("/api/auth/login", { method: "POST", body: { username, password } });
export const logout = () => api("/api/staff/logout", { method: "POST" });
export const getStaffEvents = () => api("/api/staff/events");
export const getAttendees = (eventId, search = "") =>
  api(`/api/staff/events/${eventId}/registrations${search ? `?search=${encodeURIComponent(search)}` : ""}`);
export const checkIn = (eventId, ticketCode) =>
  api(`/api/staff/events/${eventId}/check-in`, { method: "POST", body: { ticketCode } });