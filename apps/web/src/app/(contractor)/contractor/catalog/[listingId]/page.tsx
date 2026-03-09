import { createClient } from '@/lib/supabase/server';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { formatCurrency } from '@/lib/utils';

export default async function ListingDetailPage({ params }: { params: Promise<{ listingId: string }> }) {
  const { listingId } = await params;
  const supabase = await createClient();

  const { data: listing } = await supabase
    .from('listings')
    .select('*, supplier_profiles(id, company_name, description, verified, avg_rating, review_count)')
    .eq('id', listingId)
    .single();

  if (!listing) notFound();

  return (
    <div className="max-w-4xl space-y-6">
      <Link href="/contractor/catalog" className="text-sm text-brand-600 hover:text-brand-700">
        ← Back to catalog
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Images */}
        <div>
          <div className="aspect-video rounded-2xl bg-gray-100 relative overflow-hidden">
            {listing.images?.[0] ? (
              <Image src={listing.images[0]} alt={listing.title} fill className="object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-6xl">🏗️</div>
            )}
          </div>
        </div>

        {/* Details */}
        <div className="space-y-4">
          <div>
            <span className="rounded-full bg-brand-100 text-brand-700 px-2.5 py-0.5 text-xs font-medium capitalize">{listing.category}</span>
            <h1 className="mt-2 text-2xl font-bold text-gray-900">{listing.title}</h1>
            <p className="mt-1 text-gray-500 text-sm">{listing.supplier_profiles?.company_name}</p>
          </div>

          <div className="rounded-xl bg-gray-50 p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Unit price</span>
              <span className="font-bold text-gray-900 text-lg">{formatCurrency(listing.unit_price)} <span className="text-sm font-normal text-gray-500">{listing.unit}</span></span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">Minimum order</span>
              <span className="font-medium text-gray-900">{listing.minimum_order_quantity} {listing.unit}</span>
            </div>
            {listing.stock_quantity !== null && (
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">In stock</span>
                <span className="font-medium text-gray-900">{listing.stock_quantity} available</span>
              </div>
            )}
          </div>

          {listing.description && (
            <p className="text-sm text-gray-600">{listing.description}</p>
          )}

          {listing.tags?.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {listing.tags.map((tag: string) => (
                <span key={tag} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600">{tag}</span>
              ))}
            </div>
          )}

          <Link
            href={`/contractor/quotes/new?supplier=${listing.supplier_profiles?.id}&listing=${listing.id}`}
            className="block w-full rounded-lg bg-brand-600 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-brand-700 transition-colors"
          >
            Request a Quote
          </Link>
        </div>
      </div>
    </div>
  );
}
