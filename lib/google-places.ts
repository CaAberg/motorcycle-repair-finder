// Google Places API Integration
// Uses the new Places API (v1) for optimal pricing

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY;

if (!GOOGLE_PLACES_API_KEY) {
  console.warn('GOOGLE_PLACES_API_KEY is not set');
}

// Base URL for Places API (New)
const PLACES_API_BASE = 'https://places.googleapis.com/v1';

interface PlaceSearchParams {
  textQuery: string;
  locationBias?: {
    circle: {
      center: { latitude: number; longitude: number };
      radius: number;
    };
  };
}

interface PlaceSearchResult {
  places: Array<{
    id: string;
    formattedAddress: string;
    location: {
      latitude: number;
      longitude: number;
    };
    displayName: {
      text: string;
      languageCode: string;
    };
    internationalPhoneNumber?: string;
    websiteUri?: string;
    regularOpeningHours?: {
      weekdayDescriptions: string[];
    };
  }>;
}

interface PlaceDetails {
  place_id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  website: string | null;
  opening_hours: string[] | null;
}

/**
 * Search for motorcycle repair shops using Google Places API Text Search
 */
export async function searchMotorcycleShops(
  country: string,
  city?: string,
  lat?: number,
  lng?: number
): Promise<PlaceDetails[]> {
  if (!GOOGLE_PLACES_API_KEY) {
    throw new Error('Google Places API key is not configured');
  }

  // Map country codes to full names for better search results
  const countryNames: { [key: string]: string } = {
    UK: 'United Kingdom',
    DE: 'Germany',
    FR: 'France',
    ES: 'Spain',
    IT: 'Italy',
    NL: 'Netherlands',
    BE: 'Belgium',
    AT: 'Austria',
    CH: 'Switzerland',
    PT: 'Portugal',
    PL: 'Poland',
    CZ: 'Czech Republic',
    IE: 'Ireland',
    SE: 'Sweden',
    DK: 'Denmark',
    NO: 'Norway',
    FI: 'Finland',
  };

  const countryName = countryNames[country] || country;

  // Build search query with more specific terms
  let query = `motorcycle repair workshop in ${countryName}`;
  if (city) {
    query = `motorcycle repair workshop in ${city}, ${countryName}`;
  }

  const requestBody: PlaceSearchParams = {
    textQuery: query,
  };

  // Add location bias if coordinates provided (but don't restrict to it)
  if (lat !== undefined && lng !== undefined) {
    requestBody.locationBias = {
      circle: {
        center: { latitude: lat, longitude: lng },
        radius: 50000, // 50km radius
      },
    };
  }

  try {
    const response = await fetch(`${PLACES_API_BASE}/places:searchText`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_PLACES_API_KEY,
        'X-Goog-FieldMask':
          'places.id,places.displayName,places.formattedAddress,places.location,places.internationalPhoneNumber,places.websiteUri,places.regularOpeningHours.weekdayDescriptions',
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('Google Places API error:', error);
      throw new Error(`Google Places API error: ${response.status}`);
    }

    const data: PlaceSearchResult = await response.json();

    // Transform results to our format
    const results = (data.places || []).map((place) => ({
      place_id: place.id,
      name: place.displayName.text,
      address: place.formattedAddress,
      latitude: place.location.latitude,
      longitude: place.location.longitude,
      phone: place.internationalPhoneNumber || null,
      website: place.websiteUri || null,
      opening_hours: place.regularOpeningHours?.weekdayDescriptions || null,
    }));

    // Filter results to only include shops from the target country
    const countryName = countryNames[country] || country;
    return results.filter((shop) => {
      // Check if the country name appears in the address
      return shop.address.toLowerCase().includes(countryName.toLowerCase());
    });
  } catch (error) {
    console.error('Error searching motorcycle shops:', error);
    throw error;
  }
}

/**
 * Get detailed information about a specific place
 */
export async function getPlaceDetails(placeId: string): Promise<PlaceDetails | null> {
  if (!GOOGLE_PLACES_API_KEY) {
    throw new Error('Google Places API key is not configured');
  }

  try {
    const response = await fetch(`${PLACES_API_BASE}/places/${placeId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': GOOGLE_PLACES_API_KEY,
        'X-Goog-FieldMask':
          'id,displayName,formattedAddress,location,internationalPhoneNumber,websiteUri,regularOpeningHours.weekdayDescriptions',
      },
    });

    if (!response.ok) {
      console.error('Google Places API error:', response.status);
      return null;
    }

    const place = await response.json();

    return {
      place_id: place.id,
      name: place.displayName.text,
      address: place.formattedAddress,
      latitude: place.location.latitude,
      longitude: place.location.longitude,
      phone: place.internationalPhoneNumber || null,
      website: place.websiteUri || null,
      opening_hours: place.regularOpeningHours?.weekdayDescriptions || null,
    };
  } catch (error) {
    console.error('Error getting place details:', error);
    return null;
  }
}

/**
 * Calculate distance between two coordinates in meters
 */
export function calculateDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lng2 - lng1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
}

/**
 * Search for shops across multiple countries
 */
export async function searchShopsInCountries(
  countries: string[],
  query?: string,
  lat?: number,
  lng?: number
): Promise<PlaceDetails[]> {
  const allShops: PlaceDetails[] = [];

  // Search each country
  for (const countryCode of countries) {
    try {
      const shops = await searchMotorcycleShops(countryCode, query, lat, lng);
      allShops.push(...shops);
    } catch (error) {
      console.error(`Error searching in ${countryCode}:`, error);
      // Continue with other countries even if one fails
    }
  }

  // If user location provided, sort by distance
  if (lat !== undefined && lng !== undefined) {
    allShops.sort((a, b) => {
      const distA = calculateDistance(lat, lng, a.latitude, a.longitude);
      const distB = calculateDistance(lat, lng, b.latitude, b.longitude);
      return distA - distB;
    });
  }

  return allShops;
}
