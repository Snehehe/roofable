import { createClient } from '@/lib/supabase/server';
import { notFound, redirect } from 'next/navigation';
import Link from 'next/link';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { AcceptQuoteButton } from './AcceptQuoteButton';

export default async function QuoteDetailPage({ params }: { params: Promise<{ quoteId: string }> }) {
  const { quoteId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: quote } = await supabase
    .from('quotes')
    .select('*, supplier_profiles(id, company_name, verified), quote_items(*, listings(title, unit, unit_price))')
    .eq('id', quoteId)
    .eq('contractor_id', user!.id)
    .single();

  if (!quote) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/contractor/quotes" className="text-sm text-brand-600 hover:text-brand-700">← Back to quotes</Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quote #{quoteId.slice(0, 8).toUpperCase()}</h1>
          <p className="text-gray-500 text-sm mt-1">{formatDate(quote.created_at)}</p>
        </div>
        <StatusBadge status={quote.status} />
      </div>

      {/* Supplier */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-2">Supplier</h2>
        <p className="text-gray-900">{quote.supplier_profiles?.company_name}</p>
        {quote.supplier_profiles?.verified && <span className="text-xs text-green-600 font-medium">✓ Verified supplier</span>}
      </div>

      {/* Items */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Items</h2>
        <div className="space-y-3">
          {quote.quote_items?.map((item: { id: string; quantity: number; notes: string | null; quoted_unit_price: number | null; listings: { title: string; unit: string; unit_price: number } | null }) => (
            <div key={item.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
              <div>
                <p className="text-sm font-medium text-gray-900">{item.listings?.title}</p>
                <p className="text-xs text-gray-500">Qty: {item.quantity} · {item.listings?.unit}</p>
                {item.notes && <p className="text-xs text-gray-400 mt-0.5">{item.notes}</p>}
              </div>
              <div className="text-right">
                {item.quoted_unit_price ? (
                  <>
                    <p className="text-sm font-semibold text-gray-900">{formatCurrency(item.quoted_unit_price * item.quantity)}</p>
                    <p className="text-xs text-gray-500">{formatCurrency(item.quoted_unit_price)}/{item.listings?.unit}</p>
                  </>
                ) : (
                  <span className="text-xs text-gray-400">Awaiting pricing</span>
                )}
              </div>
            </div>
          ))}
        </div>
        {quote.quoted_total && (
          <div className="mt-4 flex justify-between items-center pt-4 border-t border-gray-200">
            <span className="font-semibold text-gray-900">Total</span>
            <span className="text-xl font-bold text-gray-900">{formatCurrency(quote.quoted_total)}</span>
          </div>
        )}
      </div>

      {/* Messages */}
      {(quote.message || quote.supplier_notes) && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Messages</h2>
          {quote.message && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Your message</p>
              <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{quote.message}</p>
            </div>
          )}
          {quote.supplier_notes && (
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">Supplier response</p>
              <p className="text-sm text-gray-700 bg-brand-50 rounded-lg p-3">{quote.supplier_notes}</p>
            </div>
          )}
        </div>
      )}

      {/* Accept / Reject */}
      {quote.status === 'responded' && quote.quoted_total && (
        <AcceptQuoteButton quoteId={quoteId} supplierId={quote.supplier_profiles?.id ?? ''} total={quote.quoted_total} />
      )}
    </div>
  );
}
