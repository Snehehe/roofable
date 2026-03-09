'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';

function NewQuoteForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSupplier = searchParams.get('supplier') ?? '';
  const initialListing = searchParams.get('listing') ?? '';

  const [supplierId, setSupplierId] = useState(initialSupplier);
  const [suppliers, setSuppliers] = useState<{ id: string; company_name: string }[]>([]);
  const [listings, setListings] = useState<{ id: string; title: string; unit_price: number; unit: string }[]>([]);
  const [items, setItems] = useState([{ listing_id: initialListing, quantity: 1, notes: '' }]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const supabase = createClient();
    supabase.from('supplier_profiles').select('id, company_name').then(({ data }) => {
      if (data) setSuppliers(data);
    });
  }, []);

  useEffect(() => {
    if (!supplierId) return;
    const supabase = createClient();
    supabase.from('listings').select('id, title, unit_price, unit').eq('supplier_id', supplierId).eq('is_active', true).then(({ data }) => {
      if (data) setListings(data);
    });
  }, [supplierId]);

  function addItem() {
    setItems([...items, { listing_id: '', quantity: 1, notes: '' }]);
  }

  function updateItem(i: number, field: string, value: string | number) {
    setItems(items.map((item, idx) => idx === i ? { ...item, [field]: value } : item));
  }

  function removeItem(i: number) {
    setItems(items.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!supplierId) return setError('Please select a supplier.');
    if (items.some(it => !it.listing_id)) return setError('Please select a material for each item.');
    setError(''); setLoading(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { data: quote, error: qErr } = await supabase
      .from('quotes')
      .insert({ contractor_id: user!.id, supplier_id: supplierId, message })
      .select()
      .single();

    if (qErr || !quote) { setError(qErr?.message ?? 'Failed to create quote.'); setLoading(false); return; }

    await supabase.from('quote_items').insert(
      items.map(it => ({ quote_id: quote.id, listing_id: it.listing_id, quantity: it.quantity, notes: it.notes || null }))
    );

    router.push(`/contractor/quotes/${quote.id}`);
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/contractor/quotes" className="text-sm text-brand-600 hover:text-brand-700">← Back to quotes</Link>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">New Quote Request</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Supplier */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Select Supplier</h2>
          <select
            value={supplierId}
            onChange={(e) => setSupplierId(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <option value="">Choose a supplier...</option>
            {suppliers.map((s) => (
              <option key={s.id} value={s.id}>{s.company_name}</option>
            ))}
          </select>
        </div>

        {/* Items */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Materials</h2>
          {items.map((item, i) => (
            <div key={i} className="rounded-xl border border-gray-100 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Item {i + 1}</span>
                {items.length > 1 && (
                  <button type="button" onClick={() => removeItem(i)} className="text-xs text-red-500 hover:text-red-700">Remove</button>
                )}
              </div>
              <select
                value={item.listing_id}
                onChange={(e) => updateItem(i, 'listing_id', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">Select material...</option>
                {listings.map((l) => (
                  <option key={l.id} value={l.id}>{l.title}</option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={item.quantity}
                    onChange={(e) => updateItem(i, 'quantity', parseInt(e.target.value))}
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
                <div>
                  <label className="block text-xs text-gray-500 mb-1">Notes</label>
                  <input
                    type="text"
                    value={item.notes}
                    onChange={(e) => updateItem(i, 'notes', e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                </div>
              </div>
            </div>
          ))}
          <button type="button" onClick={addItem} className="text-sm text-brand-600 hover:text-brand-700 font-medium">
            + Add another item
          </button>
        </div>

        {/* Message */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-3">Message to Supplier</h2>
          <textarea
            rows={3}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Any special requirements, delivery instructions, etc."
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        {error && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50 transition-colors"
        >
          {loading ? 'Sending...' : 'Send Quote Request'}
        </button>
      </form>
    </div>
  );
}

export default function NewQuotePage() {
  return <Suspense><NewQuoteForm /></Suspense>;
}
