import { useSyncExternalStore } from 'react';
import {
  endAllSessions,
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
  /** Whether signing in should last on this device. */
  remember: boolean;
}

let state: AccountState = { account: null, loading: false, error: null, remember: true };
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

export const setRemember = (remember: boolean) => update({ remember });

/** Changes on signing in or out, unlike the tokens, which also change in between. */
let visit = 0;

/** Loads the latest orders and points of whoever is signed in. */
export async function refreshAccount() {
  if (getSession() === null) {
    // Another tab may have signed out.
    if (state.account) update({ account: null });
    return;
  }
  const startedIn = visit;
  update({ loading: true, error: null });
  try {
    const account = await fetchAccount();
    // They may have signed out while this was on its way.
    if (visit === startedIn) update({ account, loading: false });
  } catch (error) {
    if (visit !== startedIn) return;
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
    const { remember } = state;
    setSession({ ...(await startSession(credential, remember)), remember });
    visit++;
  } catch (error) {
    update({ loading: false, error: errorMessage(error) });
    return;
  }
  await refreshAccount();
}

function forgetSession() {
  setSession(null);
  visit++;
  update({ account: null, loading: false, error: null });
}

export function signOut() {
  // If this is lost, the session runs out by itself.
  const session = getSession();
  if (session) endSession(session).catch(() => {});
  forgetSession();
}

/** Waits for the shop, because the other devices stay signed in if it fails. */
export async function signOutEverywhere() {
  update({ loading: true, error: null });
  try {
    await endAllSessions();
  } catch (error) {
    if (!isSignedOut(error)) {
      update({ loading: false, error: errorMessage(error) });
      return;
    }
  }
  forgetSession();
}
