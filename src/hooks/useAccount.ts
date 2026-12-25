import { useSyncExternalStore } from 'react';
import {
  endSession,
  errorMessage,
  fetchAccount,
  isSignedOut,
  startSession,
  type Account,
} from '../data/api';
import { getSession, setSession } from '../data/session';

export interface AccountState {
  /** Null while signed out, and until a returning customer's account has loaded. */
  account: Account | null;
  loading: boolean;
  error: string | null;
}

let state: AccountState = { account: null, loading: false, error: null };
const listeners = new Set<() => void>();

function update(next: Partial<AccountState>) {
  state = { ...state, ...next };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useAccount = () => useSyncExternalStore(subscribe, () => state);

/** Loads the latest orders and points of whoever is signed in. */
export async function refreshAccount() {
  const session = getSession();
  if (session === null) return;
  update({ loading: true, error: null });
  try {
    const account = await fetchAccount();
    // They may have signed out while this was on its way.
    if (getSession() === session) update({ account, loading: false });
  } catch (error) {
    if (getSession() !== session) return;
    if (isSignedOut(error)) {
      setSession(null);
      update({ account: null, loading: false });
    } else {
      update({ loading: false, error: errorMessage(error) });
    }
  }
}

export async function signIn(credential: string) {
  update({ loading: true, error: null });
  try {
    setSession(await startSession(credential));
  } catch (error) {
    update({ loading: false, error: errorMessage(error) });
    return;
  }
  await refreshAccount();
}

export function signOut() {
  // Sent while the session is still here. If it is lost, the session runs out by itself.
  endSession().catch(() => {});
  setSession(null);
  update({ account: null, loading: false, error: null });
}
