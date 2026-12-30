const SESSION_KEY = 'hf:session';

/** What keeps this device signed in. The server names these fields. */
export interface Session {
  /** Goes with each request, and lasts for minutes. */
  token: string;
  /** Swapped for a new pair when the token runs out. */
  refreshToken: string;
}

export interface StoredSession extends Session {
  /** Whether it outlives this tab. */
  remember: boolean;
}

// Used when storage is blocked. The session then lasts until the page closes.
let inMemory: StoredSession | null = null;

function parse(text: string): Session {
  // Before there were refresh tokens, one token was stored as it is. It works as both.
  return text.startsWith('{') ? (JSON.parse(text) as Session) : { token: text, refreshToken: text };
}

/** Read afresh each time, because another tab may have swapped the tokens or signed out. */
export function getSession(): StoredSession | null {
  try {
    const own = sessionStorage.getItem(SESSION_KEY);
    if (own) return { ...parse(own), remember: false };
    const remembered = localStorage.getItem(SESSION_KEY);
    if (remembered) return { ...parse(remembered), remember: true };
  } catch {
    // Storage is blocked or holds something unreadable.
  }
  return inMemory;
}

export function setSession(next: StoredSession | null) {
  inMemory = null;
  try {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
    if (next) {
      const { token, refreshToken, remember } = next;
      (remember ? localStorage : sessionStorage).setItem(
        SESSION_KEY,
        JSON.stringify({ token, refreshToken }),
      );
    }
  } catch {
    inMemory = next;
  }
}
