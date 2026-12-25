const SESSION_KEY = 'hf:session';

// Kept here as well, so signing in works when storage is blocked.
let token: string | null = null;
try {
  token = localStorage.getItem(SESSION_KEY);
} catch {
  // Storage is blocked. The session lasts until the page closes.
}

export const getSession = () => token;

export function setSession(next: string | null) {
  token = next;
  try {
    if (next === null) localStorage.removeItem(SESSION_KEY);
    else localStorage.setItem(SESSION_KEY, next);
  } catch {
    // As above.
  }
}
