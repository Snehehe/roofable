'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatCurrency } from '@/lib/utils';

interface QuoteItemWithListing {
  id: string;
  quantity: number;
  listings: { title: string; unit: string; unit_price: number } | null;
}

interface Props {
  quoteId: string;
  items: QuoteItemWithListing[];
}

export function RespondToQuoteForm({ quoteId, items }: Props) {
  const router = useRouter();
  const [prices, setPrices] = useState<Record<string, string>>(
    Object.fromEntries(items.map((item) => [item.id, (item.listings ? (item.listings.unit_price / 100).toFixed(2) : '')]))
  );
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const total = items.reduce((sum, item) => {
    const price = parseFloat(prices[item.id] ?? '0') || 0;
    return sum + price * item.quantity;
  }, 0);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setLoading(true);
    const res = await fetch('/api/quotes/respond', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quoteId,
        notes,
        items: items.map((item) => ({
          id: item.id,
          quoted_unit_price: Math.round(parseFloat(prices[item.id] ?? '0') * 100),
        })),
        quoted_total: Math.round(total * 100),
      }),
    });
    if (!res.ok) { const j = await res.json(); setError(j.error ?? 'Failed'); setLoading(false); return; }
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
      <h2 className="font-semibold text-gray-900">Submit Your Pricing</h2>

      {items.map((item) => (
        <div key={item.id} className="flex items-center gap-4">
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-900">{item.listings?.title}</p>
            <p className="text-xs text-gray-500">Qty: {item.quantity} · {item.listings?.unit}</p>
          </div>
          <div className="w-32">
            <label className="block text-xs text-gray-500 mb-1">Price per {item.listings?.unit}</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">$</span>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={prices[item.id]}
                onChange={(e) => setPrices({ ...prices, [item.id]: e.target.value })}
                className="w-full rounded-lg border border-gray-300 pl-7 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
          </div>
          <div className="w-24 text-right">
            <p className="text-xs text-gray-500">Subtotal</p>
            <p className="text-sm font-semibold text-gray-900">
              {formatCurrency(Math.round((parseFloat(prices[item.id] ?? '0') || 0) * item.quantity * 100))}
            </p>
          </div>
        </div>
      ))}

      <div className="border-t border-gray-100 pt-3 flex justify-between">
        <span className="font-semibold text-gray-900">Total</span>
        <span className="text-lg font-bold text-gray-900">{formatCurrency(Math.round(total * 100))}</span>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Notes to contractor</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
          placeholder="Availability, lead time, delivery info..."
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
      </div>

      {error && <div className="text-sm text-red-600">{error}</div>}

      <button type="submit" disabled={loading}
        className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50 transition-colors">
        {loading ? 'Sending...' : 'Send Quote Response'}
      </button>
    </form>
  );
}
