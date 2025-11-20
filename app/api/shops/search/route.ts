import { NextRequest, NextResponse } from 'next/server';
import { searchShopsInCountries, calculateDistance } from '@/lib/google-places';
import { createServerClient } from '@/lib/supabase';
import { searchParamsSchema } from '@/lib/schemas/shop';
import type { ShopWithDistance } from '@/types';

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validatedParams = searchParamsSchema.parse(body);

    const { countries, query, lat, lng } = validatedParams;

    // Initialize Supabase client
    const supabase = createServerClient();

    // First, check cache in Supabase for each country
    const cachedShops: ShopWithDistance[] = [];
    const countriesNeedingFetch: string[] = [];

    // If user provided a specific city query, skip cache and fetch fresh results
    const useCache = !query || query.trim() === '';

    for (const countryCode of countries) {
      if (!useCache) {
        // Skip cache when searching for specific city
        countriesNeedingFetch.push(countryCode);
        continue;
      }

      // Check if we have recent data (within 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const { data: shops, error } = await supabase
        .from('shops')
        .select('*')
        .eq('country_code', countryCode)
        .gte('updated_at', thirtyDaysAgo.toISOString());

      if (error) {
        console.error(`Error fetching cached shops for ${countryCode}:`, error);
        countriesNeedingFetch.push(countryCode);
        continue;
      }

      if (shops && shops.length > 0) {
        // Add distance if user location provided
        const shopsWithDistance = shops.map((shop) => ({
          ...shop,
          distance:
            lat !== undefined && lng !== undefined
              ? calculateDistance(lat, lng, shop.latitude, shop.longitude)
              : undefined,
        }));
        cachedShops.push(...shopsWithDistance);
      } else {
        countriesNeedingFetch.push(countryCode);
      }
    }

    // Fetch from Google Places API for countries not in cache
    let newShops: ShopWithDistance[] = [];
    if (countriesNeedingFetch.length > 0) {
      try {
        const googleShops = await searchShopsInCountries(
          countriesNeedingFetch,
          query,
          lat,
          lng
        );

        // Store new shops in database
        for (const shop of googleShops) {
          // Determine country code (this is a simplified approach)
          const countryCode = countriesNeedingFetch[0]; // You may want to improve this

          const { error: insertError } = await supabase
            .from('shops')
            .upsert(
              {
                place_id: shop.place_id,
                name: shop.name,
                address: shop.address,
                latitude: shop.latitude,
                longitude: shop.longitude,
                phone: shop.phone,
                website: shop.website,
                opening_hours: shop.opening_hours,
                country_code: countryCode,
                updated_at: new Date().toISOString(),
              },
              {
                onConflict: 'place_id',
              }
            );

          if (insertError) {
            console.error('Error inserting shop:', insertError);
          }
        }

        // Add distance to new shops
        newShops = googleShops.map((shop) => ({
          id: shop.place_id, // Temporary ID until we fetch from DB
          ...shop,
          country_code: countriesNeedingFetch[0],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          distance:
            lat !== undefined && lng !== undefined
              ? calculateDistance(lat, lng, shop.latitude, shop.longitude)
              : undefined,
        }));
      } catch (error) {
        console.error('Error fetching from Google Places:', error);
      }
    }

    // Combine cached and new shops
    let allShops = [...cachedShops, ...newShops];

    // Filter by query if provided
    if (query) {
      const lowerQuery = query.toLowerCase();
      allShops = allShops.filter(
        (shop) =>
          shop.name.toLowerCase().includes(lowerQuery) ||
          shop.address.toLowerCase().includes(lowerQuery)
      );
    }

    // Sort by distance if user location provided
    if (lat !== undefined && lng !== undefined) {
      allShops.sort((a, b) => {
        const distA = a.distance ?? Infinity;
        const distB = b.distance ?? Infinity;
        return distA - distB;
      });
    }

    // Return results
    return NextResponse.json({
      success: true,
      shops: allShops,
      count: allShops.length,
    });
  } catch (error) {
    console.error('Search API error:', error);

    if (error instanceof Error) {
      return NextResponse.json(
        {
          success: false,
          error: error.message,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error: 'An unexpected error occurred',
      },
      { status: 500 }
    );
  }
}
