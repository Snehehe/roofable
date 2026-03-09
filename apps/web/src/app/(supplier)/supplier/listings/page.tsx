import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import { formatCurrency, formatDate } from '@/lib/utils';
import type { Listing } from '@roofable/shared';

export default async function SupplierListingsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: listings } = await supabase
    .from('listings')
    .select('*')
    .eq('supplier_id', user!.id)
    .order('created_at', { ascending: false });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Listings</h1>
          <p className="text-gray-500 mt-1">Manage your material catalog</p>
        </div>
        <Link href="/supplier/listings/new" className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 transition-colors">
          + New Listing
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden">
        {!listings || listings.length === 0 ? (
          <div className="py-20 text-center text-gray-400">
            <p className="text-4xl mb-3">📝</p>
            <p className="text-lg">No listings yet.</p>
            <Link href="/supplier/listings/new" className="mt-2 inline-block text-sm text-brand-600">Create your first listing →</Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Title</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Category</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Price</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Stock</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Status</th>
                <th className="text-left px-6 py-3 font-medium text-gray-500">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {(listings as Listing[]).map((l) => (
                <tr key={l.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <Link href={`/supplier/listings/${l.id}`} className="font-medium text-gray-900 hover:text-brand-600">{l.title}</Link>
                  </td>
                  <td className="px-6 py-4 capitalize text-gray-600">{l.category}</td>
                  <td className="px-6 py-4 text-gray-900">{formatCurrency(l.unit_price)}<span className="text-gray-500 text-xs ml-1">{l.unit}</span></td>
                  <td className="px-6 py-4 text-gray-600">{l.stock_quantity ?? 'Unlimited'}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${l.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                      {l.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-gray-500">{formatDate(l.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
