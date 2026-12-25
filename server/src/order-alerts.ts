import type { Logger } from 'pino';
import type { Config } from './config.ts';
import type { PlacedOrder } from './orders/repository.ts';

export type AlertStaff = (order: PlacedOrder) => void;

const money = new Intl.NumberFormat('en-IN');

/**
 * Emails the shop about each new order, through Resend. The message leaves out
 * the customer's details: those stay on the staff page.
 */
export function createOrderAlerts(
  { alerts, publicUrl }: Pick<Config, 'alerts' | 'publicUrl'>,
  logger: Logger,
): AlertStaff {
  if (!alerts) return () => {};

  const send = async ({ reference, totalNpr }: PlacedOrder) => {
    const total = `Rs. ${money.format(totalNpr)}`;
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${alerts.apiKey}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': reference,
      },
      body: JSON.stringify({
        from: 'Himalayan Fragrance <onboarding@resend.dev>',
        to: [alerts.email],
        subject: `New order ${reference}, ${total}`,
        text: [
          `Order ${reference} for ${total} has arrived.`,
          'Open the staff page to see it and call the customer.',
          publicUrl && `${publicUrl}/staff/`,
        ]
          .filter(Boolean)
          .join('\n\n'),
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!response.ok) throw new Error(`Resend answered ${response.status}`);
  };

  // The order is already saved, so a failed email must not fail the request.
  return (order) => {
    send(order).catch((err: unknown) =>
      logger.error({ err, reference: order.reference }, 'order alert not sent'),
    );
  };
}
