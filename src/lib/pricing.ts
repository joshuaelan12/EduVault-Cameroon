// Prices and limits for the library. Used by the payment API, the dashboard and the admin panel.

export const PRICES = {
  /** Activates the account: read every paper on the website. */
  activation: 500,
  /** Download one paper, for life. */
  paper: 100,
  /** Download any paper, for life (up to DAILY_DOWNLOAD_LIMIT a day). */
  pass: 5000,
} as const;

export type PaymentPurpose = keyof typeof PRICES;

export const PURPOSE_LABELS: Record<PaymentPurpose, string> = {
  activation: 'Account activation',
  paper: 'Single paper download',
  pass: 'Download pass',
};

/** Paid downloads (single papers and the pass) a user may make per day. Free files do not count. */
export const DAILY_DOWNLOAD_LIMIT = 30;

export function isPurpose(value: unknown): value is PaymentPurpose {
  return value === 'activation' || value === 'paper' || value === 'pass';
}

/** Older payment records have no type: they were all activations. */
export function purposeOf(p: { type?: string | null; amount?: number }): PaymentPurpose {
  if (isPurpose(p.type)) return p.type;
  if (p.amount === PRICES.pass) return 'pass';
  if (p.amount === PRICES.paper) return 'paper';
  return 'activation';
}

/** Midnight today in Cameroon (UTC+1, no daylight saving), as a Date. */
export function startOfCameroonDay(now = new Date()): Date {
  const shifted = new Date(now.getTime() + 60 * 60 * 1000);
  const midnight = Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
  return new Date(midnight - 60 * 60 * 1000);
}
