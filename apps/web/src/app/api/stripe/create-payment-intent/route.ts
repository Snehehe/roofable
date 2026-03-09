import { createClient } from '@/lib/supabase/server';
import { stripe } from '@/lib/stripe/client';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { orderId } = await request.json();

  const { data: order } = await supabase
    .from('orders')
    .select('*, supplier_profiles(stripe_account_id, stripe_onboarding_complete)')
    .eq('id', orderId)
    .eq('contractor_id', user.id)
    .eq('status', 'pending_payment')
    .single();

  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 });

  const supplierAccountId = order.supplier_profiles?.stripe_account_id;
  if (!supplierAccountId || !order.supplier_profiles?.stripe_onboarding_complete) {
    return NextResponse.json({ error: 'Supplier has not completed payment setup' }, { status: 400 });
  }

  const paymentIntent = await stripe.paymentIntents.create({
    amount: order.subtotal,
    currency: 'usd',
    transfer_data: {
      destination: supplierAccountId,
      amount: order.supplier_payout,
    },
    metadata: {
      order_id: order.id,
      platform_fee: order.platform_fee,
    },
  });

  await supabase.from('orders').update({ stripe_payment_intent_id: paymentIntent.id }).eq('id', orderId);

  return NextResponse.json({ clientSecret: paymentIntent.client_secret });
}
