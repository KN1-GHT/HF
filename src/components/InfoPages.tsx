import { useState, type FormEvent, type ReactNode } from 'react';
import { errorMessage, unsubscribe } from '../data/api';
import { usePageTitle } from '../hooks/usePageTitle';
import { Breadcrumb } from './Breadcrumb';

interface InfoPageProps {
  onGoHome: () => void;
}

interface LayoutProps extends InfoPageProps {
  title: string;
  intro: string;
  children: ReactNode;
}

function Layout({ title, intro, onGoHome, children }: LayoutProps) {
  const headingRef = usePageTitle(title);
  return (
    <div className="on-light bg-ivory text-ink">
      <div className="page-shell pt-8 pb-20 lg:pt-12">
        <Breadcrumb page={title} onGoHome={onGoHome} />
        <div className="mt-6 max-w-2xl">
          <h1
            ref={headingRef}
            tabIndex={-1}
            className="title-serif text-[44px] text-ink outline-none sm:text-[56px]"
          >
            {title}
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">{intro}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

function Sections({ sections }: { sections: { heading: string; text: string[] }[] }) {
  return (
    <div className="mt-10 space-y-9">
      {sections.map(({ heading, text }) => (
        <section key={heading}>
          <h2 className="font-display text-2xl">{heading}</h2>
          {text.map((paragraph) => (
            <p key={paragraph} className="mt-2.5 text-[14.5px] leading-[1.75] text-muted">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </div>
  );
}

const PRIVACY = [
  {
    heading: 'What we ask for',
    text: [
      'To place an order we need your name, phone number and delivery address. Email and a note are optional. For the newsletter we only need your email address.',
    ],
  },
  {
    heading: 'What we use it for',
    text: [
      'We use your details to confirm, pack and deliver your order, to show you its progress, and to keep your reward points. We send the newsletter only to people who join it.',
    ],
  },
  {
    heading: 'Who can see it',
    text: [
      'Our staff see orders after signing in. Order tracking needs both the order number and the phone number, and never shows a name or address.',
      'Orders and newsletter addresses are stored with our hosting company, Render, in Singapore. Like most servers, ours also notes the internet address of each request, to stop misuse.',
    ],
  },
  {
    heading: 'What stays in your browser',
    text: [
      'Your bag, your wishlist and some perfume descriptions are kept in your own browser, so they are still there when you return. Clearing your browser data removes them. We set no advertising or tracking cookies.',
    ],
  },
  {
    heading: 'Other services this website loads',
    text: [
      'The website is hosted by GitHub, its lettering comes from Google Fonts, and perfume notes come from Scento. Your browser contacts them directly, so they can see your internet address.',
    ],
  },
  {
    heading: 'Changing or removing your details',
    text: [
      'You can ask us to correct or delete your details when we call you about your order. You can leave the newsletter at any time on the Unsubscribe page.',
    ],
  },
];

export function PrivacyPage(props: InfoPageProps) {
  return (
    <Layout
      {...props}
      title="Privacy Policy"
      intro="What we know about you, why we need it, and who else is involved."
    >
      <Sections sections={PRIVACY} />
    </Layout>
  );
}

const QUESTIONS = [
  {
    heading: 'How do I pay?',
    text: ['You pay nothing on the website. After you order, we call you to agree delivery and payment.'],
  },
  {
    heading: 'What is a decant?',
    text: [
      'A small amount of the original perfume, moved from its bottle into a travel atomizer. It is a good way to wear a scent for a while before buying the full bottle.',
    ],
  },
  {
    heading: 'Where is my order?',
    text: [
      'Open Track Your Order and enter your order number with the phone number you ordered with. The page shows each step from our shelf to your door.',
    ],
  },
  {
    heading: 'Can I change or cancel my order?',
    text: ['Tell us when we call to confirm it. Nothing is sent before we have spoken to you.'],
  },
  {
    heading: 'How do reward points work?',
    text: [
      'You earn 1 point for every Rs. 100 of an order, added when it is delivered. A point is worth Rs. 1, and up to Rs. 3 as you rise through the tiers.',
      'To spend them, choose Use reward points at checkout and enter the number of an earlier order. Points can pay for up to half of an order, and come back if that order is cancelled.',
    ],
  },
  {
    heading: 'Is gift wrap extra?',
    text: ['No, it is free. Tick the box in your bag.'],
  },
];

export function FaqPage(props: InfoPageProps) {
  return (
    <Layout {...props} title="Questions" intro="Short answers to what customers ask us most.">
      <Sections sections={QUESTIONS} />
    </Layout>
  );
}

export function UnsubscribePage(props: InfoPageProps) {
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (state === 'sending') return;
    setState('sending');
    setError(null);
    try {
      await unsubscribe(email);
      setState('done');
    } catch (reason) {
      setError(errorMessage(reason));
      setState('idle');
    }
  };

  return (
    <Layout
      {...props}
      title="Unsubscribe"
      intro="Leave our newsletter. Your orders and reward points are not affected."
    >
      <div role="status">
        {state === 'done' && (
          <p className="mt-8 rounded-xl border border-line bg-paper p-5 text-[15px] font-semibold">
            Done. {email.trim()} will not get our newsletter.
          </p>
        )}
      </div>
      {state !== 'done' && (
        <form onSubmit={handleSubmit} className="mt-8 max-w-md space-y-5">
          <label className="block text-[13px] font-semibold">
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              required
              className="mt-1.5 h-12 w-full rounded-md border border-line bg-well px-3.5 text-base text-ink"
            />
          </label>
          <button
            type="submit"
            aria-disabled={state === 'sending'}
            className="flex h-12 w-full items-center justify-center rounded-md bg-action text-[13px] font-semibold text-action-text uppercase transition-colors hover:bg-action-hover aria-disabled:opacity-70"
          >
            {state === 'sending' ? 'One moment…' : 'Unsubscribe'}
          </button>
          <p role="alert" className="text-[13px] font-medium text-danger empty:hidden">
            {error}
          </p>
        </form>
      )}
    </Layout>
  );
}
