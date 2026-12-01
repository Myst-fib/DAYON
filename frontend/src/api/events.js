import { api } from "./client";

export const getEvents = () => api("/api/public/events");
export const getEvent = (id) => api(`/api/public/events/${id}`);
export const registerForEvent = (eventId, data) =>
  api(`/api/public/events/${eventId}/registrations`, { method: "POST", body: data });
export const getTicket = (code) =>
  api(`/api/public/tickets/${encodeURIComponent(code)}`);