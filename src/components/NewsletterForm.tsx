import { motion, useAnimationControls } from 'framer-motion';
import { CircleAlert } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { errorMessage } from '../data/api';
import { SuccessCheck } from './fx/SuccessCheck';
import { TextSwap } from './fx/TextSwap';

interface NewsletterFormProps {
  /** Rejects with a message to show if the address could not be saved. */
  onSubscribe: (email: string) => Promise<void>;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function NewsletterForm({ onSubscribe }: NewsletterFormProps) {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [joined, setJoined] = useState(false);
  const shake = useAnimationControls();
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const trimmed = email.trim();
    if (!EMAIL_PATTERN.test(trimmed)) {
      setError('Not sent. Enter a full email address, like you@example.com.');
      inputRef.current?.focus();
      // Each swing is smaller than the one before.
      void shake.start({
        x: [0, -9, 8, -6, 4, -2, 0],
        transition: { duration: 0.42, ease: 'easeInOut' },
      });
      return;
    }
    setSending(true);
    try {
      await onSubscribe(trimmed);
    } catch (reason) {
      setError(errorMessage(reason));
      return;
    } finally {
      setSending(false);
    }
    setEmail('');
    setJoined(true);
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setJoined(false), 2600);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6">
      <label htmlFor="hf-newsletter" className="block text-[13px] font-semibold">
        Weekly news and exclusive promotions
      </label>
      <motion.div
        animate={shake}
        className={`mt-2 flex overflow-hidden rounded-md border bg-raised focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#B27D2E] ${
          error ? 'border-[#F0A198]' : 'border-white/30'
        }`}
      >
        <input
          ref={inputRef}
          id="hf-newsletter"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setError(null);
          }}
          aria-invalid={error !== null}
          aria-describedby={error ? 'hf-newsletter-error' : undefined}
          placeholder="you@example.com"
          className="h-10 min-w-0 flex-1 bg-transparent px-3 text-base text-white outline-none placeholder:text-white/60 sm:text-[13px]"
        />
        <button
          type="submit"
          disabled={sending}
          className="shrink-0 bg-sand px-4 text-[13px] font-bold text-night -outline-offset-4 transition-colors hover:bg-sand-light"
        >
          <TextSwap swapKey={joined ? 'joined' : sending ? 'sending' : 'join'}>
            {joined ? (
              <>
                <SuccessCheck className="h-4 w-4" />
                Joined
              </>
            ) : sending ? (
              'Joining…'
            ) : (
              'Join'
            )}
          </TextSwap>
        </button>
      </motion.div>
      <p
        id="hf-newsletter-error"
        role="alert"
        className="mt-1.5 flex min-h-[18px] items-start gap-1.5 text-xs font-medium text-[#F5B5AD]"
      >
        {error && (
          <>
            <CircleAlert className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {error}
          </>
        )}
      </p>
    </form>
  );
}
