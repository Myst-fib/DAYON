const KEY = "dayon.staff";

export function getSession() {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (new Date(session.expiresAt) <= new Date()) {
      sessionStorage.removeItem(KEY);
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function setSession(session) {
  try { sessionStorage.setItem(KEY, JSON.stringify(session)); } catch { /* storage blocked */ }
}

export function clearSession() {
  try { sessionStorage.removeItem(KEY); } catch { /* storage blocked */ }
}