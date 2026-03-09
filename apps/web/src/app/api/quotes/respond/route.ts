import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { quoteId, notes, items, quoted_total } = await request.json();

  // Verify supplier owns this quote
  const { data: quote } = await supabase.from('quotes').select('id, supplier_id').eq('id', quoteId).single();
  if (!quote || quote.supplier_id !== user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  // Update each quote item with unit price
  for (const item of items) {
    await supabase.from('quote_items').update({ quoted_unit_price: item.quoted_unit_price }).eq('id', item.id);
  }

  // Update quote status
  await supabase.from('quotes').update({
    status: 'responded',
    supplier_notes: notes || null,
    quoted_total,
  }).eq('id', quoteId);

  return NextResponse.json({ success: true });
}
