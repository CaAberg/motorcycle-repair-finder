import { NextRequest, NextResponse } from 'next/server';
import { searchShopsInCountries, calculateDistance } from '@/lib/google-places';
import { createServerClient } from '@/lib/supabase';

// Security: Add an API key to prevent unauthorized refreshes
const REFRESH_API_KEY = process.env.REFRESH_API_KEY || 'your-secret-key';

export async function POST(request: NextRequest) {
  try {
    // Verify API key
    const authHeader = request.headers.get('authorization');
    const apiKey = authHeader?.replace('Bearer ', '');
    
    if (apiKey !== REFRESH_API_KEY) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const supabase = createServerClient();

    // Get all countries
    const { data: countries, error: countriesError } = await supabase
      .from('countries')
      .select('code, name')
      .eq('enabled', true);

    if (countriesError) {
      throw new Error(`Failed to fetch countries: ${countriesError.message}`);
    }

    if (!countries || countries.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No countries to refresh',
        refreshed: 0,
      });
    }

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    let totalRefreshed = 0;
    let totalErrors = 0;
    const results: { country: string; status: string; count?: number; error?: string }[] = [];

    // Process each country
    for (const country of countries) {
      try {
        // Check if this country needs refreshing
        const { data: staleShops, error: checkError } = await supabase
          .from('shops')
          .select('count')
          .eq('country_code', country.code)
          .lt('updated_at', thirtyDaysAgo.toISOString());

        if (checkError) {
          throw new Error(`Error checking ${country.code}: ${checkError.message}`);
        }

        const needsRefresh = !staleShops || staleShops.length === 0;

        if (needsRefresh) {
          console.log(`Refreshing data for ${country.name} (${country.code})`);

          // Fetch fresh data from Google Places
          const shops = await searchShopsInCountries([country.code]);

          if (shops.length === 0) {
            results.push({
              country: country.name,
              status: 'no_data',
              count: 0,
            });
            continue;
          }

          // Update database
          let updatedCount = 0;
          for (const shop of shops) {
            const { error: upsertError } = await supabase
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
                  country_code: country.code,
                  updated_at: new Date().toISOString(),
                },
                {
                  onConflict: 'place_id',
                }
              );

            if (!upsertError) {
              updatedCount++;
            } else {
              console.error(`Error upserting shop in ${country.code}:`, upsertError);
            }
          }

          totalRefreshed += updatedCount;
          results.push({
            country: country.name,
            status: 'refreshed',
            count: updatedCount,
          });

          console.log(`✓ Refreshed ${updatedCount} shops for ${country.name}`);
        } else {
          results.push({
            country: country.name,
            status: 'up_to_date',
          });
          console.log(`✓ ${country.name} is up to date`);
        }

        // Add small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 1000));

      } catch (error) {
        totalErrors++;
        const errorMessage = error instanceof Error ? error.message : 'Unknown error';
        results.push({
          country: country.name,
          status: 'error',
          error: errorMessage,
        });
        console.error(`✗ Error refreshing ${country.name}:`, errorMessage);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Refresh completed. ${totalRefreshed} shops updated across ${countries.length} countries.`,
      totalRefreshed,
      totalErrors,
      results,
    });

  } catch (error) {
    console.error('Refresh API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}

// GET endpoint for manual testing
export async function GET(request: NextRequest) {
  return NextResponse.json({
    message: 'Refresh endpoint is active. Use POST with Authorization header to trigger refresh.',
    usage: {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer YOUR_REFRESH_API_KEY',
      },
    },
  });
}
