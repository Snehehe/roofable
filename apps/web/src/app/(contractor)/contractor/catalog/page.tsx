import { createClient } from '@/lib/supabase/server';
import Link from 'next/link';
import Image from 'next/image';
import { formatCurrency } from '@/lib/utils';
import type { Listing } from '@roofable/shared';

const CATEGORIES = ['all', 'shingles', 'underlayment', 'flashing', 'fasteners', 'gutters', 'insulation', 'ventilation', 'tools', 'other'] as const;

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; q?: string }>;
}) {
  const { category, q } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from('listings')
    .select('*, supplier_profiles(id, company_name, verified, avg_rating)')
    .eq('is_active', true)
    .order('created_at', { ascending: false });

  if (category && category !== 'all') {
    query = query.eq('category', category);
  }
  if (q) {
    query = query.textSearch('search_vector', q, { type: 'websearch' });
  }

  const { data: listings } = await query;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Material Catalog</h1>
        <p className="text-gray-500 mt-1">Browse roofing materials from verified suppliers</p>
      </div>

      {/* Search */}
      <form className="flex gap-3">
        <input
          name="q"
          defaultValue={q}
          placeholder="Search materials..."
          className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
        />
        <button type="submit" className="rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
          Search
        </button>
      </form>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap">
        {CATEGORIES.map((cat) => (
          <Link
            key={cat}
            href={`/contractor/catalog?category=${cat}${q ? `&q=${q}` : ''}`}
            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
              (category ?? 'all') === cat
                ? 'bg-brand-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-brand-300'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </Link>
        ))}
      </div>

      {/* Listings grid */}
      {!listings || listings.length === 0 ? (
        <div className="rounded-2xl bg-white border border-gray-200 py-20 text-center text-gray-400">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-lg">No materials found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(listings as (Listing & { supplier_profiles: { id: string; company_name: string; verified: boolean; avg_rating: number } | null })[]).map((listing) => (
            <Link
              key={listing.id}
              href={`/contractor/catalog/${listing.id}`}
              className="group rounded-2xl bg-white border border-gray-200 overflow-hidden hover:shadow-md hover:border-brand-200 transition-all"
            >
              {/* Image */}
              <div className="aspect-video bg-gray-100 relative">
                {listing.images[0] ? (
                  <Image src={listing.images[0]} alt={listing.title} fill className="object-cover" />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center text-4xl">🏗️</div>
                )}
              </div>
              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-gray-900 group-hover:text-brand-700 line-clamp-2">{listing.title}</h3>
                  <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 capitalize flex-shrink-0">{listing.category}</span>
                </div>
                <p className="mt-1 text-sm text-gray-500">{listing.supplier_profiles?.company_name}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <span className="text-lg font-bold text-gray-900">{formatCurrency(listing.unit_price)}</span>
                    <span className="text-xs text-gray-500 ml-1">{listing.unit}</span>
                  </div>
                  <span className="text-sm text-gray-500">Min. {listing.minimum_order_quantity}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
