'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { formatCurrency } from '@/lib/utils';

interface Props {
  quoteId: string;
  supplierId: string;
  total: number;
}

export function AcceptQuoteButton({ quoteId, supplierId, total }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [address, setAddress] = useState({ line1: '', city: '', state: '', zip: '' });
  const [step, setStep] = useState<'confirm' | 'address'>('confirm');

  async function handleAccept() {
    if (!address.line1 || !address.city || !address.state || !address.zip) {
      return setError('Please fill in all delivery address fields.');
    }
    setLoading(true); setError('');
    const res = await fetch('/api/quotes/accept', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ quoteId, supplierId, address }),
    });
    const json = await res.json();
    if (!res.ok) { setError(json.error ?? 'Failed'); setLoading(false); return; }
    router.push(`/contractor/orders/${json.orderId}`);
  }

  if (step === 'confirm') {
    return (
      <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
        <h2 className="font-semibold text-green-900 mb-2">Supplier has responded!</h2>
        <p className="text-sm text-green-700 mb-4">Total quoted: <strong>{formatCurrency(total)}</strong></p>
        <div className="flex gap-3">
          <button onClick={() => setStep('address')} className="flex-1 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-green-700 transition-colors">
            Accept & Place Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 space-y-4">
      <h2 className="font-semibold text-gray-900">Delivery Address</h2>
      {[
        { label: 'Street address', field: 'line1', placeholder: '123 Main St' },
        { label: 'City', field: 'city', placeholder: 'Houston' },
        { label: 'State', field: 'state', placeholder: 'TX' },
        { label: 'ZIP code', field: 'zip', placeholder: '77001' },
      ].map(({ label, field, placeholder }) => (
        <div key={field}>
          <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
          <input
            value={address[field as keyof typeof address]}
            onChange={(e) => setAddress({ ...address, [field]: e.target.value })}
            placeholder={placeholder}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      ))}
      {error && <div className="text-sm text-red-600">{error}</div>}
      <button
        onClick={handleAccept}
        disabled={loading}
        className="w-full rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50 transition-colors"
      >
        {loading ? 'Placing order...' : `Place Order · ${formatCurrency(total)}`}
      </button>
    </div>
  );
}
