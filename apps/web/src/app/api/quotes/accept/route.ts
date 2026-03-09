import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';
import { calculateFees, getCommissionRate } from '@/lib/stripe/client';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { quoteId, supplierId, address } = await request.json();

  // Fetch quote with items
  const { data: quote } = await supabase
    .from('quotes')
    .select('*, quote_items(*, listings(title, unit_price))')
    .eq('id', quoteId)
    .eq('contractor_id', user.id)
    .eq('status', 'responded')
    .single();

  if (!quote) return NextResponse.json({ error: 'Quote not found or not in responded state' }, { status: 404 });

  const commissionRate = await getCommissionRate();
  const subtotal = quote.quoted_total ?? 0;
  const { platformFee, supplierPayout } = calculateFees(subtotal, commissionRate);

  // Update quote status
  await supabase.from('quotes').update({ status: 'accepted' }).eq('id', quoteId);

  // Create order
  const { data: order, error: orderErr } = await supabase
    .from('orders')
    .insert({
      quote_id: quoteId,
      contractor_id: user.id,
      supplier_id: supplierId,
      status: 'pending_payment',
      subtotal,
      platform_fee: platformFee,
      supplier_payout: supplierPayout,
      delivery_line1: address.line1,
      delivery_line2: address.line2 ?? null,
      delivery_city: address.city,
      delivery_state: address.state,
      delivery_zip: address.zip,
      delivery_country: 'US',
    })
    .select()
    .single();

  if (orderErr || !order) return NextResponse.json({ error: orderErr?.message ?? 'Failed to create order' }, { status: 500 });

  // Insert order items (snapshot)
  const orderItems = quote.quote_items.map((item: { listings: { title: string; unit_price: number } | null; quoted_unit_price: number | null; quantity: number; listing_id: string }) => ({
    order_id: order.id,
    listing_id: item.listing_id,
    listing_title: item.listings?.title ?? 'Unknown',
    unit_price: item.quoted_unit_price ?? 0,
    quantity: item.quantity,
    subtotal: (item.quoted_unit_price ?? 0) * item.quantity,
  }));
  await supabase.from('order_items').insert(orderItems);

  return NextResponse.json({ orderId: order.id });
}
