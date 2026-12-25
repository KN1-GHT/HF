// Google needs the language here and on the button, or it follows the visitor's location.
const SCRIPT_URL = 'https://accounts.google.com/gsi/client?hl=en';

/** The parts we use of https://developers.google.com/identity/gsi/web/reference/js-reference */
interface GoogleIdentity {
  initialize(options: {
    client_id: string;
    callback: (response: { credential: string }) => void;
  }): void;
  renderButton(parent: HTMLElement, options: Record<string, string | number>): void;
}

declare global {
  interface Window {
    google?: { accounts: { id: GoogleIdentity } };
  }
}

function loadScript(): Promise<GoogleIdentity> {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      if (window.google) resolve(window.google.accounts.id);
      else reject(new Error('Google sign-in did not start'));
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('Google sign-in did not load'));
    };
    document.head.append(script);
  });
}

let ready: Promise<GoogleIdentity> | null = null;

/** Loads Google's sign-in once, the first time a visitor needs it. */
export function loadGoogle(
  findClientId: () => Promise<string>,
  onCredential: (credential: string) => void,
): Promise<GoogleIdentity> {
  ready ??= Promise.all([loadScript(), findClientId()])
    .then(([google, clientId]) => {
      google.initialize({
        client_id: clientId,
        callback: ({ credential }) => onCredential(credential),
      });
      return google;
    })
    .catch((error: unknown) => {
      ready = null; // Let the next attempt try again.
      throw error;
    });
  return ready;
}
