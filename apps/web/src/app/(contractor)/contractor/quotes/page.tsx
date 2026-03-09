import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Quote } from '@roofable/shared';

export default async function ContractorQuotesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: quotes } = await supabase
    .from('quotes')
    .select('*, supplier_profiles(company_name)')
    .eq('contractor_id', user!.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Quotes</h1>
          <p className="text-gray-500 mt-1">Track your quote requests and responses</p>
        </div>
        <Link href="/contractor/quotes/new" className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition-colors">
          + New Quote Request
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {!quotes || quotes.length === 0 ? (
          <div className="py-20 text-center text-gray-400">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-lg">No quotes yet.</p>
            <Link href="/contractor/catalog" className="mt-2 inline-block text-sm text-brand-600">Browse catalog to request a quote →</Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Quote</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Supplier</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Date</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Total</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(quotes as (Quote & { supplier_profiles: { company_name: string } | null })[]).map((q) => (
                <tr key={q.id} className="hover:bg-gray-50 cursor-pointer">
                  <td className="px-6 py-4">
                    <Link href={`/contractor/quotes/${q.id}`} className="font-medium text-gray-900 hover:text-brand-600">
                      #{q.id.slice(0, 8).toUpperCase()}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{q.supplier_profiles?.company_name ?? '—'}</td>
                  <td className="px-6 py-4 text-gray-500">{formatDate(q.created_at)}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {q.quoted_total ? formatCurrency(q.quoted_total) : '—'}
                  </td>
                  <td className="px-6 py-4"><StatusBadge status={q.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
