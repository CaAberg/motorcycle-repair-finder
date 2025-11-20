'use client';

import React, { useState } from 'react';
import { Button, Input, Checkbox } from './ui';
import { MapPin } from 'lucide-react';

interface Country {
  code: string;
  name: string;
}

const EUROPEAN_COUNTRIES: Country[] = [
  { code: 'UK', name: 'United Kingdom' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'ES', name: 'Spain' },
  { code: 'IT', name: 'Italy' },
  { code: 'NL', name: 'Netherlands' },
  { code: 'BE', name: 'Belgium' },
  { code: 'AT', name: 'Austria' },
  { code: 'CH', name: 'Switzerland' },
  { code: 'PT', name: 'Portugal' },
  { code: 'PL', name: 'Poland' },
  { code: 'CZ', name: 'Czech Republic' },
  { code: 'IE', name: 'Ireland' },
  { code: 'SE', name: 'Sweden' },
  { code: 'DK', name: 'Denmark' },
  { code: 'NO', name: 'Norway' },
  { code: 'FI', name: 'Finland' },
];

interface SearchFiltersProps {
  onSearch: (params: {
    countries: string[];
    query?: string;
    lat?: number;
    lng?: number;
  }) => void;
  isLoading?: boolean;
}

export const SearchFilters: React.FC<SearchFiltersProps> = ({
  onSearch,
  isLoading = false,
}) => {
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState('');

  const handleCountryToggle = (countryCode: string) => {
    setSelectedCountries((prev) =>
      prev.includes(countryCode)
        ? prev.filter((c) => c !== countryCode)
        : [...prev, countryCode]
    );
    setError('');
  };

  const handleSelectAll = () => {
    setSelectedCountries(EUROPEAN_COUNTRIES.map((c) => c.code));
    setError('');
  };

  const handleDeselectAll = () => {
    setSelectedCountries([]);
  };

  const handleSearch = () => {
    if (selectedCountries.length === 0) {
      setError('Please select at least one country');
      return;
    }

    onSearch({
      countries: selectedCountries,
      query: searchQuery.trim() || undefined,
    });
  };

  const handleSearchNearMe = () => {
    if (selectedCountries.length === 0) {
      setError('Please select at least one country');
      return;
    }

    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        onSearch({
          countries: selectedCountries,
          query: searchQuery.trim() || undefined,
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (error) => {
        setError('Unable to get your location. Please try again.');
        console.error('Geolocation error:', error);
      }
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6 border border-gray-light">
      <h2 className="text-2xl font-bold text-dark-primary mb-4">
        Find Motorcycle Repair Shops
      </h2>

      {/* Country Selection */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-medium text-dark-primary">
            Select Countries <span className="text-danger">*</span>
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-sm text-primary-orange hover:underline"
              disabled={isLoading}
            >
              Select All
            </button>
            <span className="text-gray-dark">|</span>
            <button
              type="button"
              onClick={handleDeselectAll}
              className="text-sm text-primary-orange hover:underline"
              disabled={isLoading}
            >
              Deselect All
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {EUROPEAN_COUNTRIES.map((country) => (
            <Checkbox
              key={country.code}
              label={country.name}
              checked={selectedCountries.includes(country.code)}
              onChange={() => handleCountryToggle(country.code)}
              disabled={isLoading}
            />
          ))}
        </div>

        {error && (
          <p className="mt-2 text-sm text-danger" role="alert">
            {error}
          </p>
        )}
      </div>

      {/* Search Input */}
      <div className="mb-6">
        <Input
          label="Narrow by City or Address (optional)"
          placeholder="e.g., Berlin, Munich, Paris..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          disabled={isLoading}
        />
        <p className="mt-1 text-xs text-gray-dark">
          Leave blank to search all shops in selected countries, or enter a city to filter results
        </p>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 mt-6">
        <Button
          onClick={handleSearch}
          disabled={isLoading}
          className="flex-1"
          size="lg"
        >
          {isLoading ? 'Searching...' : 'Search'}
        </Button>
        <Button
          variant="secondary"
          onClick={handleSearchNearMe}
          disabled={isLoading}
          className="flex-1 sm:flex-none flex items-center justify-center gap-2"
          size="lg"
        >
          <MapPin size={20} />
          Search Near Me
        </Button>
      </div>
    </div>
  );
};
