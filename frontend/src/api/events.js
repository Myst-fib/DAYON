import { api } from "./client";

export const getEvents = () => api("/api/public/events");
export const getEvent = (id) => api(`/api/public/events/${id}`);
export const registerForEvent = (eventId, data) =>
  api(`/api/public/events/${eventId}/registrations`, { method: "POST", body: data });
export const lookupTicket = (ticketCode, email) =>
  api("/api/public/tickets/lookup", { method: "POST", body: { ticketCode, email } });
export const cancelTicket = (ticketCode, email) =>
  api("/api/public/tickets/cancel", { method: "POST", body: { ticketCode, email } });