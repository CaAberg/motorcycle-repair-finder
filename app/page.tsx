'use client';

import { useState } from 'react';
import { SearchFilters } from '@/components/SearchFilters';
import { ShopList } from '@/components/ShopList';
import { MapView } from '@/components/MapView';
import type { ShopWithDistance } from '@/types';

export default function Home() {
  const [shops, setShops] = useState<ShopWithDistance[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [selectedShop, setSelectedShop] = useState<ShopWithDistance | null>(null);

  const handleSearch = async (params: {
    countries: string[];
    query?: string;
    lat?: number;
    lng?: number;
  }) => {
    setIsLoading(true);
    setHasSearched(true);

    try {
      const response = await fetch('/api/shops/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch shops');
      }

      const data = await response.json();
      
      if (data.success) {
        setShops(data.shops || []);
      } else {
        console.error('API error:', data.error);
        setShops([]);
      }
    } catch (error) {
      console.error('Search error:', error);
      setShops([]);
      // TODO: Show error toast/notification to user
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewMap = (shop: ShopWithDistance) => {
    setSelectedShop(shop);
  };

  return (
    <div className="min-h-screen bg-off-white">
      {/* Header */}
      <header className="bg-linear-to-br from-accent-orange to-black shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 className="text-3xl font-bold text-off-white">
            Motorcycle Repair Finder
          </h1>
          <p className="text-off-white/90 mt-1">
            Find trusted motorcycle repair shops across Europe
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Section */}
        <div className="mb-8">
          <SearchFilters onSearch={handleSearch} isLoading={isLoading} />
        </div>

        {/* Results Section */}
        {hasSearched && (
          <div>
            <ShopList
              shops={shops}
              onViewMap={handleViewMap}
              isLoading={isLoading}
            />
          </div>
        )}

        {/* Welcome Message (shown before first search) */}
        {!hasSearched && (
          <div className="text-center py-12">
            <div className="max-w-2xl mx-auto">
              <h2 className="text-2xl font-bold text-dark-primary mb-4">
                Welcome to Motorcycle Repair Finder
              </h2>
              <p className="text-gray-dark mb-4">
                Search for motorcycle repair shops across 17 European countries.
                Select your countries of interest and start searching!
              </p>
              <div className="bg-primary-yellow/20 border border-primary-yellow rounded-lg p-6 mt-6">
                <h3 className="font-semibold text-dark-primary mb-2">
                  How to use:
                </h3>
                <ul className="text-left text-dark-primary space-y-2">
                  <li>✓ Select one or more countries from the list above</li>
                  <li>✓ Optionally, enter a city or address to narrow your search</li>
                  <li>✓ Click "Search" or use "Search Near Me" to find shops</li>
                  <li>✓ View shop details and get directions on the map</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-dark-primary text-off-white mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p>&copy; 2025 Motorcycle Repair Finder. All rights reserved.</p>
        </div>
      </footer>

      {/* Map Modal */}
      {selectedShop && (
        <MapView shop={selectedShop} onClose={() => setSelectedShop(null)} />
      )}
    </div>
  );
}
