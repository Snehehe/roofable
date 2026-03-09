import Stripe from 'stripe';

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
  typescript: true,
});

export const COMMISSION_RATE_DEFAULT = 0.05; // 5%

export async function getCommissionRate(): Promise<number> {
  // In production, read from platform_config table
  return COMMISSION_RATE_DEFAULT;
}

export function calculateFees(subtotalCents: number, rateDecimal: number) {
  const platformFee = Math.round(subtotalCents * rateDecimal);
  const supplierPayout = subtotalCents - platformFee;
  return { platformFee, supplierPayout };
}
