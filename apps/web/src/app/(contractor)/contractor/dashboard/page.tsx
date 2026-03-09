import { createClient } from '@/lib/supabase/server';
import { StatCard } from '@/components/shared/StatCard';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatRelativeTime } from '@/lib/utils';
import Link from 'next/link';
import type { Quote, Order } from '@roofable/shared';

export default async function ContractorDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const [quotesRes, ordersRes] = await Promise.all([
    supabase.from('quotes').select('*').eq('contractor_id', user!.id).order('created_at', { ascending: false }).limit(5),
    supabase.from('orders').select('*').eq('contractor_id', user!.id).order('created_at', { ascending: false }).limit(5),
  ]);

  const quotes = (quotesRes.data ?? []) as Quote[];
  const orders = (ordersRes.data ?? []) as Order[];

  const totalSpend = orders
    .filter((o) => ['paid', 'processing', 'shipped', 'delivered'].includes(o.status))
    .reduce((sum, o) => sum + o.subtotal, 0);

  const activeOrders = orders.filter((o) => ['paid', 'processing', 'shipped'].includes(o.status)).length;
  const pendingQuotes = quotes.filter((q) => q.status === 'pending').length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Welcome back! Here's what's happening.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Spend" value={formatCurrency(totalSpend)} icon="💳" />
        <StatCard label="Active Orders" value={activeOrders} icon="📦" />
        <StatCard label="Pending Quotes" value={pendingQuotes} icon="📋" />
      </div>

      {/* Recent Quotes */}
      <div className="bg-white rounded-2xl border border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Quotes</h2>
          <Link href="/contractor/quotes" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
            View all
          </Link>
        </div>
        {quotes.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400">
            <p className="text-3xl mb-2">📋</p>
            <p>No quotes yet. <Link href="/contractor/catalog" className="text-brand-600">Browse the catalog</Link> to get started.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {quotes.map((q) => (
              <Link key={q.id} href={`/contractor/quotes/${q.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900">Quote #{q.id.slice(0, 8)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatRelativeTime(q.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  {q.quoted_total && <span className="text-sm font-medium text-gray-900">{formatCurrency(q.quoted_total)}</span>}
                  <StatusBadge status={q.status} />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-gray-200">
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Recent Orders</h2>
          <Link href="/contractor/orders" className="text-sm text-brand-600 hover:text-brand-700 font-medium">
            View all
          </Link>
        </div>
        {orders.length === 0 ? (
          <div className="px-6 py-12 text-center text-gray-400">
            <p className="text-3xl mb-2">📦</p>
            <p>No orders yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {orders.map((o) => (
              <Link key={o.id} href={`/contractor/orders/${o.id}`} className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors">
                <div>
                  <p className="text-sm font-medium text-gray-900">Order #{o.id.slice(0, 8)}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatRelativeTime(o.created_at)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-900">{formatCurrency(o.subtotal)}</span>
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
