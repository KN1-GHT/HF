import { useEffect, useRef, useState } from 'react';
import { fetchGoogleClientId } from '../data/api';
import { loadGoogle } from '../data/google';
import { setRemember, signIn, useAccount } from '../hooks/useAccount';
import { Checkbox } from './fx/Checkbox';

/** Google's own button. The account it leads to appears in `useAccount`. */
export function GoogleSignIn() {
  const { loading, error, remember } = useAccount();
  const buttonRef = useRef<HTMLDivElement>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    let ignore = false;
    loadGoogle(fetchGoogleClientId, (credential) => void signIn(credential))
      .then((google) => {
        if (ignore || !buttonRef.current) return;
        google.renderButton(buttonRef.current, {
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          width: 280,
          locale: 'en',
        });
        setStatus('ready');
      })
      .catch(() => {
        if (!ignore) setStatus('failed');
      });
    return () => {
      ignore = true;
    };
  }, [attempt]);

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        ref={buttonRef}
        inert={loading}
        className={`min-h-11 [color-scheme:light] ${loading ? 'opacity-50' : ''}`}
      />
      <Checkbox
        checked={remember}
        onChange={setRemember}
        className="min-h-11 text-left"
        label={
          <span>
            Remember me
            <span className="block text-xs text-muted">
              {remember
                ? 'Stays signed in for 30 days after each visit'
                : 'Signs out when you close this tab'}
            </span>
          </span>
        }
      />
      <p role="status" className="text-[13px] font-medium text-muted empty:hidden">
        {loading
          ? 'Signing you in…'
          : status === 'loading' && 'Connecting to Google. This can take up to a minute.'}
      </p>
      <p role="alert" className="text-center text-[13px] font-medium text-danger empty:hidden">
        {error ?? (status === 'failed' && 'Signing in could not load.')}
      </p>
      {status === 'failed' && (
        <button
          type="button"
          onClick={() => {
            setStatus('loading');
            setAttempt((count) => count + 1);
          }}
          className="tap-area text-[13px] font-semibold text-ink underline underline-offset-4"
        >
          Try again
        </button>
      )}
    </div>
  );
}
