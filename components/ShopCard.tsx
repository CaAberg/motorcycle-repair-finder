'use client';

import React from 'react';
import { Card } from './ui';
import { Phone, Globe, MapPin, Clock } from 'lucide-react';
import type { ShopWithDistance } from '@/types';

interface ShopCardProps {
  shop: ShopWithDistance;
  onViewMap: (shop: ShopWithDistance) => void;
}

export const ShopCard: React.FC<ShopCardProps> = ({ shop, onViewMap }) => {
  const formatDistance = (distance?: number) => {
    if (!distance) return null;
    
    if (distance < 1000) {
      return `${Math.round(distance)}m`;
    }
    return `${(distance / 1000).toFixed(1)}km`;
  };

  const handlePhoneClick = (phone: string) => {
    window.location.href = `tel:${phone}`;
  };

  const handleWebsiteClick = (website: string) => {
    window.open(website, '_blank', 'noopener,noreferrer');
  };

  return (
    <Card hoverable className="h-full flex flex-col">
      <div className="flex-1">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-lg font-bold text-dark-primary pr-2">
            {shop.name}
          </h3>
          {shop.distance && (
            <span className="text-sm font-medium text-primary-orange bg-primary-yellow/20 px-2 py-1 rounded whitespace-nowrap">
              {formatDistance(shop.distance)} away
            </span>
          )}
        </div>

        {/* Address */}
        <div className="flex items-start gap-2 mb-3 text-gray-dark">
          <MapPin size={16} className="mt-1 shrink-0" />
          <p className="text-sm">{shop.address}</p>
        </div>

        {/* Phone */}
        {shop.phone && (
          <div className="flex items-center gap-2 mb-2">
            <Phone size={16} className="text-gray-dark shrink-0" />
            <button
              onClick={() => handlePhoneClick(shop.phone!)}
              className="text-sm text-primary-orange hover:underline"
            >
              {shop.phone}
            </button>
          </div>
        )}

        {/* Website */}
        {shop.website && (
          <div className="flex items-center gap-2 mb-3">
            <Globe size={16} className="text-gray-dark shrink-0" />
            <button
              onClick={() => handleWebsiteClick(shop.website!)}
              className="text-sm text-primary-orange hover:underline truncate"
            >
              Visit Website
            </button>
          </div>
        )}

        {/* Opening Hours */}
        {shop.opening_hours && shop.opening_hours.length > 0 && (
          <div className="flex items-start gap-2 mb-3">
            <Clock size={16} className="text-gray-dark shrink-0 mt-1" />
            <div className="text-sm text-gray-dark">
              <details className="cursor-pointer">
                <summary className="hover:text-dark-primary">Opening Hours</summary>
                <ul className="mt-2 space-y-1">
                  {shop.opening_hours.map((hours, index) => (
                    <li key={index} className="text-xs">
                      {hours}
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </div>
        )}
      </div>

      {/* View on Map Button */}
      <button
        onClick={() => onViewMap(shop)}
        className="mt-4 w-full bg-primary-yellow text-dark-primary font-medium py-2 px-4 rounded-lg hover:bg-primary-orange-light transition-colors focus:outline-none focus:ring-2 focus:ring-primary-orange focus:ring-offset-2"
      >
        View on Map
      </button>
    </Card>
  );
};
