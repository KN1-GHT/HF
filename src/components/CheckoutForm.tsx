import type { ComponentProps, FormEvent } from 'react';
import type { OrderDetails } from '../data/api';

export const CHECKOUT_FORM_ID = 'checkout-form';

const CONTROL =
  'mt-1.5 w-full rounded-md border border-line bg-navy-deep px-3 text-base text-ink placeholder:text-faint sm:text-sm';

interface CheckoutFormProps {
  details: OrderDetails;
  onChange: (details: OrderDetails) => void;
  onSubmit: () => void;
  disabled: boolean;
  /** The signed-in address the order will belong to. */
  email: string;
}

/** Contact and delivery details. The submit button sits outside, in the bag's footer. */
export function CheckoutForm({ details, onChange, onSubmit, disabled, email }: CheckoutFormProps) {
  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  const bind = (name: keyof OrderDetails) => ({
    name,
    value: details[name],
    onChange: (e: { target: { value: string } }) => onChange({ ...details, [name]: e.target.value }),
  });

  return (
    <form id={CHECKOUT_FORM_ID} onSubmit={handleSubmit}>
      <h3 className="font-display text-2xl text-ink">Delivery details</h3>
      <p className="mt-1.5 text-[13px] leading-relaxed font-medium text-muted">
        Nothing to pay now. We will call you to confirm delivery and payment.
      </p>
      <p className="mt-3 text-[13px] font-medium break-words text-muted">
        Ordering as <strong className="text-ink">{email}</strong>
      </p>
      <fieldset disabled={disabled} className="mt-5 space-y-4 disabled:opacity-60">
        <legend className="sr-only">Your details</legend>
        <Field label="Full name" autoComplete="name" maxLength={100} required autoFocus {...bind('name')} />
        <Field
          label="Phone"
          type="tel"
          autoComplete="tel"
          pattern="\s*\+?[\d\s\-]{7,20}\s*"
          title="A phone number we can call, using digits only"
          maxLength={20}
          required
          {...bind('phone')}
        />
        <Field label="City or town" autoComplete="address-level2" maxLength={100} required {...bind('city')} />
        <Field
          label="Street address and landmark"
          autoComplete="street-address"
          maxLength={300}
          required
          {...bind('address')}
        />
        <label className="block text-[13px] font-semibold text-ink">
          Note for us (optional)
          <textarea rows={2} maxLength={500} className={`${CONTROL} py-2.5`} {...bind('note')} />
        </label>
      </fieldset>
    </form>
  );
}

function Field({ label, ...input }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className="block text-[13px] font-semibold text-ink">
      {label}
      <input className={`${CONTROL} h-11`} {...input} />
    </label>
  );
}
