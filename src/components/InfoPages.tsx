import { useState, type FormEvent, type ReactNode } from 'react';
import { errorMessage, unsubscribe } from '../data/api';
import { formatNpr } from '../data/fragrances';
import { PREMIUM_BOX } from '../data/premiumBox';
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
    <div className="on-light min-h-screen bg-ivory text-ink">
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
      'To order, you sign in with Google, which gives us your name and email address. We never see your Google password. We also need a phone number and delivery address. For the newsletter we only need your email address.',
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
      'You see your own orders after signing in, and our staff see them after signing in to the staff page. Order tracking needs both the order number and the phone number, and never shows a name or address.',
      'Accounts, orders and newsletter addresses are stored with our hosting company, Render, in Singapore. Like most servers, ours also notes the internet address of each request, to stop misuse.',
    ],
  },
  {
    heading: 'What stays in your browser',
    text: [
      'Your cart, your wishlist, your sign-in and some perfume descriptions are kept in your own browser, so they are still there when you return. Without “Remember me”, your sign-in goes when you close the tab. With it, you stay signed in for 30 days after your last visit. Clearing your browser data removes all of these. We set no advertising or tracking cookies.',
    ],
  },
  {
    heading: 'Other services this website loads',
    text: [
      'The website is hosted by GitHub, its lettering comes from Google Fonts, and perfume notes come from Scento. When you sign in, the button comes from Google. Your browser contacts them directly, so they can see your internet address.',
    ],
  },
  {
    heading: 'Changing or removing your details',
    text: [
      'You can ask us to correct or delete your account and details when we call you about your order. You can leave the newsletter at any time on the Unsubscribe page.',
    ],
  },
];

export function PrivacyPage(props: InfoPageProps) {
  return (
    <Layout
      {...props}
      title="Privacy policy"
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
    heading: 'Do I need an account to order?',
    text: [
      'Yes. You sign in with Google, so there is no new password to remember. Your orders and points are then kept together under Your Account.',
    ],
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
      'Open Your Account to see all your orders. You can also open Track Your Order and enter the order number with the phone number you ordered with. Both show each step from our shelf to your door.',
    ],
  },
  {
    heading: 'Can I change or cancel my order?',
    text: ['Tell us when we call to confirm it. Nothing is sent before we have spoken to you.'],
  },
  {
    heading: 'How do reward points work?',
    text: [
      'You earn 7 points for every Rs. 100 of an order, added when it is delivered.',
      'You choose how to spend them at checkout. As cashback, each point takes Rs. 1 off, for up to half of an order. In the Points Bazaar they buy more products, and every 7 points count as 10.',
      'Points belong to the account you order with, and come back if the order you spent them on is cancelled.',
    ],
  },
  {
    heading: 'Can you pack my order as a gift?',
    text: [
      `Yes. Tick the premium box in your cart and we pack your order in it for ${formatNpr(PREMIUM_BOX.priceNpr)}.`,
    ],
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
