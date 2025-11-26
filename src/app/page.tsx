'use client'

import { useMarketplaceListings } from '@/hooks/useMarketplaceListings'
import { NFTCard } from '@/components/ui/NFTCard'

export default function Home() {
  const { data: listings, isLoading } = useMarketplaceListings()

  return (
    <div className="container mx-auto">
      <h1 className="text-3xl font-bold mb-8">Marketplace</h1>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : listings && listings.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {listings.map((listing) => (
            <NFTCard
              key={listing.tokenId.toString()}
              tokenId={listing.tokenId}
              price={listing.price}
              seller={listing.seller}
              isListed={listing.isListed}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-gray-500">
          No NFTs currently listed for sale.
        </div>
      )}
    </div>
  );
}
