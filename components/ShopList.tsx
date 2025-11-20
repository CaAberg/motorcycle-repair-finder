'use client';

import React from 'react';
import { ShopCard } from './ShopCard';
import type { ShopWithDistance } from '@/types';

interface ShopListProps {
  shops: ShopWithDistance[];
  onViewMap: (shop: ShopWithDistance) => void;
  isLoading?: boolean;
}

export const ShopList: React.FC<ShopListProps> = ({
  shops,
  onViewMap,
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-light border-t-primary-orange mb-4"></div>
          <p className="text-gray-dark">Searching for shops...</p>
        </div>
      </div>
    );
  }

  if (shops.length === 0) {
    return (
      <div className="bg-gray-light rounded-lg p-8 text-center">
        <p className="text-gray-dark text-lg mb-2">No shops found</p>
        <p className="text-sm text-gray-dark">
          Try adjusting your search criteria or selecting different countries.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4">
        <p className="text-dark-primary font-medium">
          Found {shops.length} {shops.length === 1 ? 'shop' : 'shops'}
        </p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {shops.map((shop) => (
          <ShopCard key={shop.id} shop={shop} onViewMap={onViewMap} />
        ))}
      </div>
    </div>
  );
};
