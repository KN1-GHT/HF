export interface Email {
  apiKey: string;
  from: string;
  to: string;
  subject: string;
  paragraphs: string[];
  /** Resend sends one email for each key, however often it is asked within a day. */
  idempotencyKey: string;
}

const money = new Intl.NumberFormat('en-IN');
export const formatNpr = (amount: number) => `Rs. ${money.format(amount)}`;

/** Sends a plain text email through Resend. */
export async function sendEmail({ apiKey, from, to, subject, paragraphs, idempotencyKey }: Email) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify({ from, to: [to], subject, text: paragraphs.join('\n\n') }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Resend answered ${response.status}`);
}
