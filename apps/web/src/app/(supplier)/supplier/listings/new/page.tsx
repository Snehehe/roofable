'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import Link from 'next/link';
import type { MaterialCategory } from '@roofable/shared';

const CATEGORIES: MaterialCategory[] = ['shingles', 'underlayment', 'flashing', 'fasteners', 'gutters', 'insulation', 'ventilation', 'tools', 'other'];

export default function NewListingPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    title: '', description: '', category: 'shingles' as MaterialCategory,
    unit: '', unit_price: '', minimum_order_quantity: '1', stock_quantity: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function set(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title || !form.unit || !form.unit_price) return setError('Title, unit, and price are required.');
    setError(''); setLoading(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();

    const { error: err } = await supabase.from('listings').insert({
      supplier_id: user!.id,
      title: form.title,
      description: form.description || null,
      category: form.category,
      unit: form.unit,
      unit_price: Math.round(parseFloat(form.unit_price) * 100),
      minimum_order_quantity: parseInt(form.minimum_order_quantity) || 1,
      stock_quantity: form.stock_quantity ? parseInt(form.stock_quantity) : null,
    });

    if (err) { setError(err.message); setLoading(false); return; }
    router.push('/supplier/listings');
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <Link href="/supplier/listings" className="text-sm text-brand-600 hover:text-brand-700">← Back to listings</Link>
        <h1 className="mt-4 text-2xl font-bold text-gray-900">Create New Listing</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
          <h2 className="font-semibold text-gray-900">Material Details</h2>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
            <input value={form.title} onChange={(e) => set('title', e.target.value)} required
              placeholder="e.g. GAF Timberline HDZ Shingles - Charcoal"
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={form.description} onChange={(e) => set('description', e.target.value)} rows={3}
              placeholder="Describe the material, brand, specifications..."
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category *</label>
              <select value={form.category} onChange={(e) => set('category', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500">
                {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit *</label>
              <input value={form.unit} onChange={(e) => set('unit', e.target.value)} required
                placeholder="per bundle, per square, each"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Price (USD) *</label>
              <input type="number" step="0.01" min="0.01" value={form.unit_price} onChange={(e) => set('unit_price', e.target.value)} required
                placeholder="45.00"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min. Order Qty</label>
              <input type="number" min="1" value={form.minimum_order_quantity} onChange={(e) => set('minimum_order_quantity', e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Stock (blank=unlimited)</label>
              <input type="number" min="0" value={form.stock_quantity} onChange={(e) => set('stock_quantity', e.target.value)}
                placeholder="∞"
                className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500" />
            </div>
          </div>
        </div>

        {error && <div className="rounded-lg bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">{error}</div>}

        <button type="submit" disabled={loading}
          className="w-full rounded-lg bg-brand-600 px-4 py-3 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50 transition-colors">
          {loading ? 'Creating...' : 'Create Listing'}
        </button>
      </form>
    </div>
  );
}
