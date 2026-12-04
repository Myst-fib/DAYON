import { getSession, clearSession } from "../lib/auth";

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080";

export class ApiError extends Error {
  constructor(status, message, fieldErrors = {}) {
    super(message);
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export async function api(path, { method = "GET", body } = {}) {
  const isStaff = path.startsWith("/api/staff");
  const headers = {};
  if (body) headers["Content-Type"] = "application/json";
  const session = isStaff ? getSession() : null;
  if (session) headers.Authorization = `Bearer ${session.token}`;

  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(data?.message || (res.status === 403 ? "You don't have permission to do that." : data?.error) || `Request failed (${res.status})`,);
  }

  const data = await res.json().catch(() => null);

  if (res.status === 401 && isStaff) {
    clearSession();
    window.location.assign("/staff/login");
  }
  if (!res.ok) {
    throw new ApiError(
      res.status,
      data?.message || data?.error || `Request failed (${res.status})`,
      data?.fieldErrors ?? {}
    );
  }
  return data;
}
export async function download(path, filename) {
  const session = getSession();
  let res;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      headers: session ? { Authorization: `Bearer ${session.token}` } : {},
    });
  } catch {
    throw new ApiError(0, "Cannot reach the server. Check your connection and try again.");
  }
  if (res.status === 401) {
    clearSession();
    window.location.assign("/staff/login");
  }
  if (!res.ok) throw new ApiError(res.status, `Download failed (${res.status})`);

  const url = URL.createObjectURL(await res.blob());
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}