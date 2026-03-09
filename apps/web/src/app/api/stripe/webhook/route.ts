import { stripe } from '@/lib/stripe/client';
import { createAdminClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import type Stripe from 'stripe';

export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get('stripe-signature');
  if (!sig) return NextResponse.json({ error: 'Missing signature' }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!);
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  const supabase = await createAdminClient();

  switch (event.type) {
    case 'payment_intent.succeeded': {
      const pi = event.data.object as Stripe.PaymentIntent;
      const orderId = pi.metadata.order_id;
      if (orderId) {
        await supabase.from('orders').update({ status: 'paid', stripe_payment_intent_id: pi.id }).eq('id', orderId);
      }
      break;
    }
    case 'payment_intent.payment_failed': {
      const pi = event.data.object as Stripe.PaymentIntent;
      const orderId = pi.metadata.order_id;
      if (orderId) {
        await supabase.from('orders').update({ status: 'cancelled' }).eq('id', orderId);
      }
      break;
    }
    case 'account.updated': {
      const account = event.data.object as Stripe.Account;
      if (account.charges_enabled && account.payouts_enabled) {
        await supabase.from('supplier_profiles').update({ stripe_onboarding_complete: true }).eq('stripe_account_id', account.id);
      }
      break;
    }
  }

  return NextResponse.json({ received: true });
}
