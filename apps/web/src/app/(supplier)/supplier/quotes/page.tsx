import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatDate } from '@/lib/utils';
import type { Quote } from '@roofable/shared';

export default async function SupplierQuotesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: quotes } = await supabase
    .from('quotes')
    .select('*, contractor_profiles(company_name)')
    .eq('supplier_id', user!.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Quote Requests</h1>
        <p className="text-gray-500 mt-1">Respond to incoming quote requests from contractors</p>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {!quotes || quotes.length === 0 ? (
          <div className="py-20 text-center text-gray-400">
            <p className="text-4xl mb-3">📋</p>
            <p>No quote requests yet.</p>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Quote</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Contractor</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Date</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(quotes as (Quote & { contractor_profiles: { company_name: string } | null })[]).map((q) => (
                <tr key={q.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <Link href={`/supplier/quotes/${q.id}`} className="font-medium text-gray-900 hover:text-brand-600">
                      #{q.id.slice(0, 8).toUpperCase()}
                    </Link>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{q.contractor_profiles?.company_name ?? '—'}</td>
                  <td className="px-6 py-4 text-gray-500">{formatDate(q.created_at)}</td>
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
