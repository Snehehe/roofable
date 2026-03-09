import { createClient } from '@/lib/supabase/server';
import { StatCard } from '@/components/shared/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import Link from 'next/link';
import type { Quote, Order } from '@roofable/shared';

export default async function SupplierDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [quotesRes, ordersRes, listingsRes] = await Promise.all([
    supabase.from('quotes').select('*').eq('supplier_id', user!.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('orders').select('*').eq('supplier_id', user!.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('listings').select('id').eq('supplier_id', user!.id).eq('is_active', true),
  ]);

  const quotes = (quotesRes.data ?? []) as Quote[];
  const orders = (ordersRes.data ?? []) as Order[];
  const activeListings = listingsRes.data?.length ?? 0;

  const totalRevenue = orders
    .filter((o) => ['paid', 'processing', 'shipped', 'delivered'].includes(o.status))
    .reduce((sum, o) => sum + o.supplier_payout, 0);
  const pendingQuotes = quotes.filter((q) => q.status === 'pending').length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Your supply business overview</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Revenue" value={formatCurrency(totalRevenue)} icon="💰" />
        <StatCard label="Pending Quotes" value={pendingQuotes} icon="📋" />
        <StatCard label="Active Listings" value={activeListings} icon="📝" />
      </div>

      {/* Pending Quotes */}
      <div className="bg-white rounded-2xl border border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Incoming Quote Requests</h2>
          <Link href="/supplier/quotes" className="text-sm text-brand-600 hover:text-brand-700 font-medium">View all</Link>
        </div>
        {quotes.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400">
            <p className="text-3xl mb-2">📋</p>
            <p>No quote requests yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {quotes.map((q) => (
              <Link key={q.id} href={`/supplier/quotes/${q.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900">Quote #{q.id.slice(0, 8)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatRelativeTime(q.created_at)}</p>
                </div>
                <StatusBadge status={q.status} />
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Orders</h2>
          <Link href="/supplier/orders" className="text-sm text-brand-600 hover:text-brand-700 font-medium">View all</Link>
        </div>
        {orders.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400">
            <p className="text-3xl mb-2">📦</p>
            <p>No orders yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {orders.map((o) => (
              <Link key={o.id} href={`/supplier/orders/${o.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900">Order #{o.id.slice(0, 8)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatRelativeTime(o.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-900">{formatCurrency(o.supplier_payout)}</span>
                  <StatusBadge status={o.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
