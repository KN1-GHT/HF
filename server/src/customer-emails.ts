import type { Logger } from 'pino';
import type { Config } from './config.ts';
import { formatNpr, sendEmail } from './email.ts';
import type { PlacedOrder } from './orders/repository.ts';

export interface OrderNews extends PlacedOrder {
  event: 'placed' | 'dispatched';
  /** Missing on orders from before there were accounts. */
  email: string | null;
}

export type EmailCustomer = (news: OrderNews) => void;

const MESSAGES: Record<OrderNews['event'], (order: PlacedOrder) => [subject: string, text: string]> = {
  placed: ({ reference, totalNpr }) => [
    `We have your order ${reference}`,
    `Thank you for your order. It comes to ${formatNpr(totalNpr)}, and we will call you to confirm the delivery.`,
  ],
  dispatched: ({ reference }) => [
    `Your order ${reference} is on its way`,
    'Your order has left our shelf and is on its way to you.',
  ],
};

/** Emails customers when their order is placed and dispatched, if a sender is set. */
export function createCustomerEmails(
  { customerEmails }: Pick<Config, 'customerEmails'>,
  logger: Logger,
): EmailCustomer {
  if (!customerEmails) return () => {};

  // As with staff alerts, a failed email must not fail the request.
  return ({ event, email, reference, totalNpr }) => {
    if (!email) return;
    const [subject, text] = MESSAGES[event]({ reference, totalNpr });
    sendEmail({
      apiKey: customerEmails.apiKey,
      from: `Himalayan Fragrance <${customerEmails.from}>`,
      to: email,
      subject,
      paragraphs: [
        'Namaste,',
        text,
        `Your order number is ${reference}. You can follow it under Your Account on our website.`,
        'Himalayan Fragrance',
      ],
      idempotencyKey: `${reference}-${event}`,
    }).catch((err: unknown) => logger.error({ err, reference, event }, 'customer email not sent'));
  };
}
