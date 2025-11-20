// Shop related types
export interface Shop {
  id: string;
  place_id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  phone: string | null;
  website: string | null;
  opening_hours: string[] | null;
  country_code: string;
  created_at: string;
  updated_at: string;
}

// Country types
export interface Country {
  id: string;
  code: string;
  name: string;
  enabled: boolean;
}

// Search parameters
export interface SearchParams {
  countries: string[];
  query?: string;
  lat?: number;
  lng?: number;
  radius?: number;
}

// Shop with distance (for search results with geolocation)
export interface ShopWithDistance extends Shop {
  distance?: number;
}

// Google Places API types
export interface PlaceResult {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  formatted_phone_number?: string;
  website?: string;
  opening_hours?: {
    weekday_text: string[];
  };
}
