'use client';

import React, { useEffect, useRef, useState } from 'react';
import type { ShopWithDistance } from '@/types';
import { X } from 'lucide-react';

interface MapViewProps {
  shop: ShopWithDistance;
  onClose: () => void;
}

export const MapView: React.FC<MapViewProps> = ({ shop, onClose }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initMap = async () => {
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      
      if (!apiKey) {
        setError('Google Maps API key is not configured');
        setIsLoading(false);
        return;
      }

      try {
        // Load Google Maps script
        if (!document.getElementById('google-maps-script')) {
          const script = document.createElement('script');
          script.id = 'google-maps-script';
          script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
          script.async = true;
          script.defer = true;
          
          await new Promise<void>((resolve, reject) => {
            script.onload = () => resolve();
            script.onerror = () => reject(new Error('Failed to load Google Maps'));
            document.head.appendChild(script);
          });
        } else if (!window.google) {
          // Wait for existing script to load
          await new Promise<void>((resolve) => {
            const checkGoogle = setInterval(() => {
              if (window.google && window.google.maps) {
                clearInterval(checkGoogle);
                resolve();
              }
            }, 100);
          });
        }
        
        if (!mapRef.current) return;

        const shopLocation = {
          lat: shop.latitude,
          lng: shop.longitude,
        };

        // Create map
        const mapInstance = new google.maps.Map(mapRef.current, {
          center: shopLocation,
          zoom: 15,
          mapTypeControl: true,
          streetViewControl: true,
          fullscreenControl: true,
        });

        // Create marker with custom color
        const marker = new google.maps.Marker({
          position: shopLocation,
          map: mapInstance,
          title: shop.name,
          animation: google.maps.Animation.DROP,
        });

        // Create info window
        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="padding: 8px; max-width: 250px;">
              <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold; color: #1F1300;">
                ${shop.name}
              </h3>
              <p style="margin: 0 0 8px 0; font-size: 14px; color: #212529;">
                ${shop.address}
              </p>
              ${shop.phone ? `
                <p style="margin: 0 0 8px 0; font-size: 14px;">
                  <strong>Phone:</strong> <a href="tel:${shop.phone}" style="color: #F7934C;">${shop.phone}</a>
                </p>
              ` : ''}
              ${shop.website ? `
                <p style="margin: 0 0 8px 0; font-size: 14px;">
                  <a href="${shop.website}" target="_blank" rel="noopener noreferrer" style="color: #F7934C;">Visit Website</a>
                </p>
              ` : ''}
              <a 
                href="https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}" 
                target="_blank" 
                rel="noopener noreferrer"
                style="display: inline-block; margin-top: 8px; padding: 6px 12px; background: #F7934C; color: white; text-decoration: none; border-radius: 4px; font-size: 14px;"
              >
                Get Directions
              </a>
            </div>
          `,
        });

        // Open info window by default
        infoWindow.open(mapInstance, marker);

        // Add click listener to marker
        marker.addListener('click', () => {
          infoWindow.open(mapInstance, marker);
        });

        setMap(mapInstance);
        setIsLoading(false);
      } catch (err) {
        console.error('Error loading map:', err);
        setError('Failed to load map');
        setIsLoading(false);
      }
    };

    initMap();
  }, [shop]);

  // Handle escape key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-xl w-full max-w-4xl h-[600px] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-light">
          <div>
            <h2 className="text-xl font-bold text-dark-primary">{shop.name}</h2>
            <p className="text-sm text-gray-dark">{shop.address}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-light rounded-lg transition-colors"
            aria-label="Close map"
          >
            <X size={24} className="text-dark-primary" />
          </button>
        </div>

        {/* Map Container */}
        <div className="flex-1 relative">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-light">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-gray-light border-t-primary-orange mb-4"></div>
                <p className="text-gray-dark">Loading map...</p>
              </div>
            </div>
          )}

          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-light">
              <div className="text-center">
                <p className="text-danger mb-2">{error}</p>
                <button
                  onClick={onClose}
                  className="text-primary-orange hover:underline"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          <div ref={mapRef} className="w-full h-full" />
        </div>

        {/* Footer with action buttons */}
        <div className="p-4 border-t border-gray-light flex gap-3">
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${shop.latitude},${shop.longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 bg-primary-orange text-off-white font-medium py-2 px-4 rounded-lg hover:bg-accent-orange transition-colors text-center"
          >
            Get Directions
          </a>
          {shop.phone && (
            <a
              href={`tel:${shop.phone}`}
              className="flex-1 bg-success text-dark-primary font-medium py-2 px-4 rounded-lg hover:bg-success/90 transition-colors text-center"
            >
              Call Shop
            </a>
          )}
          {shop.website && (
            <a
              href={shop.website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 bg-gray-light text-dark-primary font-medium py-2 px-4 rounded-lg hover:bg-gray-dark hover:text-off-white transition-colors text-center"
            >
              Visit Website
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
