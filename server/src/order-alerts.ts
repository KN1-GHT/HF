import type { Logger } from 'pino';
import type { Config } from './config.ts';
import { formatNpr, sendEmail } from './email.ts';
import type { PlacedOrder } from './orders/repository.ts';

export type AlertStaff = (order: PlacedOrder) => void;

/**
 * Emails the shop about each new order. The message leaves out the customer's
 * details: those stay on the staff page.
 */
export function createOrderAlerts(
  { alerts, publicUrl }: Pick<Config, 'alerts' | 'publicUrl'>,
  logger: Logger,
): AlertStaff {
  if (!alerts) return () => {};

  // The order is already saved, so a failed email must not fail the request.
  return ({ reference, totalNpr }) => {
    const total = formatNpr(totalNpr);
    sendEmail({
      apiKey: alerts.apiKey,
      from: 'Himalayan Fragrance <onboarding@resend.dev>',
      to: alerts.email,
      subject: `New order ${reference}, ${total}`,
      paragraphs: [
        `Order ${reference} for ${total} has arrived.`,
        'Open the staff page to see it and call the customer.',
        ...(publicUrl ? [`${publicUrl}/staff/`] : []),
      ],
      idempotencyKey: reference,
    }).catch((err: unknown) => logger.error({ err, reference }, 'order alert not sent'));
  };
}
