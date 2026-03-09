import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import { RespondToQuoteForm } from './RespondToQuoteForm';

export default async function SupplierQuoteDetailPage({ params }: { params: Promise<{ quoteId: string }> }) {
  const { quoteId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: quote } = await supabase
    .from('quotes')
    .select('*, contractor_profiles(company_name, avg_rating, review_count), quote_items(*, listings(title, unit, unit_price))')
    .eq('id', quoteId)
    .eq('supplier_id', user!.id)
    .single();

  if (!quote) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <Link href="/supplier/quotes" className="text-sm text-brand-600 hover:text-brand-700">← Back to quotes</Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quote #{quoteId.slice(0, 8).toUpperCase()}</h1>
          <p className="text-gray-500 text-sm mt-1">{formatDate(quote.created_at)}</p>
        </div>
        <StatusBadge status={quote.status} />
      </div>

      {/* Contractor Info */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-2">Contractor</h2>
        <p className="text-gray-900">{quote.contractor_profiles?.company_name}</p>
        {quote.contractor_profiles?.review_count > 0 && (
          <p className="text-sm text-gray-500 mt-1">⭐ {Number(quote.contractor_profiles.avg_rating).toFixed(1)} ({quote.contractor_profiles.review_count} reviews)</p>
        )}
      </div>

      {/* Items */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Requested Items</h2>
        <div className="space-y-3">
          {quote.quote_items?.map((item: { id: string; quantity: number; notes: string | null; quoted_unit_price: number | null; listings: { title: string; unit: string; unit_price: number } | null }) => (
            <div key={item.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
              <div>
                <p className="text-sm font-medium text-gray-900">{item.listings?.title}</p>
                <p className="text-xs text-gray-500">Qty: {item.quantity} · {item.listings?.unit}</p>
                <p className="text-xs text-gray-400">List price: {formatCurrency(item.listings?.unit_price ?? 0)}/{item.listings?.unit}</p>
                {item.notes && <p className="text-xs text-amber-600 mt-0.5">Note: {item.notes}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Contractor message */}
      {quote.message && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Contractor Message</h2>
          <p className="text-sm text-gray-700 bg-gray-50 rounded-lg p-3">{quote.message}</p>
        </div>
      )}

      {/* Respond form */}
      {quote.status === 'pending' && (
        <RespondToQuoteForm quoteId={quoteId} items={quote.quote_items ?? []} />
      )}

      {quote.status !== 'pending' && quote.supplier_notes && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-2">Your Response</h2>
          <p className="text-sm text-gray-700 bg-brand-50 rounded-lg p-3">{quote.supplier_notes}</p>
          {quote.quoted_total && (
            <p className="mt-3 text-right font-bold text-gray-900">Total: {formatCurrency(quote.quoted_total)}</p>
          )}
        </div>
      )}
    </div>
  );
}
