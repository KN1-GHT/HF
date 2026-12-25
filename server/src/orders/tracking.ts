import { z } from 'zod';

export const trackOrderSchema = z.object({
  reference: z.string().trim().min(1).max(30),
  phone: z.string().trim().min(1).max(30),
});

/** Accepts "hf-abcd2345", "HF ABCD 2345" and "ABCD2345" as the same order number. */
export function normalizeReference(input: string): string {
  const characters = input.toUpperCase().replace(/[^A-Z0-9]/g, '');
  return `HF-${characters.length > 8 ? characters.replace(/^HF/, '') : characters}`;
}

/** The part of a Nepali number that stays the same with or without +977 or a leading 0. */
export function subscriberNumber(phone: string): string {
  const digits = phone.replace(/\D/g, '').replace(/^00/, '');
  const local = digits.length > 10 ? digits.replace(/^977/, '') : digits;
  return local.replace(/^0/, '');
}

export function isSamePhone(a: string, b: string): boolean {
  const number = subscriberNumber(a);
  return number !== '' && number === subscriberNumber(b);
}
