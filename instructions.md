# Motorcycle Repair Shop Finder - Europe

Build a website for finding motorcycle repair shops across Europe.

## Technical Stack
- **Framework:** Next.js 14+ (App Router)
- **Language:** TypeScript (strict mode)
- **Styling:** Tailwind CSS
- **Validation:** Zod schemas for all data
- **Backend:** Supabase (PostgreSQL database, authentication)
- **External API:** Google Places API (for shop data and maps)

## Core Features

### 1. Search Functionality
- Display checkboxes for European countries (UK, Germany, France, Spain, Italy, Netherlands, Belgium, Austria, Switzerland, Portugal, etc.)
- Allow multiple country selection
- Show results based on selected countries
- Include a text search field for city/address
- Add "Search Near Me" button using geolocation

### 2. Shop Listings
Display each shop with:
- Shop name
- Full address
- Distance from user (if using geolocation)
- Phone number (click to call on mobile)
- Website link (if available)
- Opening hours
- "View on Map" button

### 3. Map Integration
- Embed Google Maps showing shop location
- Option to get directions
- Display multiple shops on map with markers
- Clicking marker shows shop info popup

### 4. Data Management
- Fetch shop data from Google Places API
- Cache results in Supabase to minimize API costs
- Store: name, address, coordinates, phone, website, opening hours, place_id
- Update cached data every 30 days

## Design Requirements

### Responsive Design
- **Mobile First** (default)
- **Tablet:** `md:` prefix (768px)
- **Desktop:** `lg:` prefix (1024px)

### Color Palette
Create Tailwind config with these colors:

**Primary Colors:**
- `primary-yellow`: #FFC15E
- `primary-orange-light`: #F7B05B
- `primary-orange`: #F7934C
- `accent-orange`: #CC5803

**Neutral Colors:**
- `dark-primary`: #1F1300
- `gray-dark`: #212529
- `gray-light`: #e9ecef
- `off-white`: #f8f9fa

**Action Colors:**
- `success`: #a7c957 (accept/confirm buttons)
- `danger`: #c1121f (decline/cancel buttons)

**Accessibility:**
- All text must have WCAG AA contrast ratio (4.5:1 minimum)
- Use `dark-primary` (#1F1300) for text on light backgrounds
- Use `off-white` (#f8f9fa) for text on dark backgrounds

## Database Schema (Supabase)

### Table: `shops`
```sql
- id (uuid, primary key)
- place_id (text, unique, from Google Places)
- name (text, required)
- address (text, required)
- latitude (float, required)
- longitude (float, required)
- phone (text, nullable)
- website (text, nullable)
- opening_hours (jsonb, nullable)
- country_code (text, required) -- e.g., 'DE', 'FR', 'UK'
- created_at (timestamp)
- updated_at (timestamp)
```

### Table: `countries`
```sql
- id (uuid, primary key)
- code (text, unique) -- e.g., 'DE', 'FR'
- name (text) -- e.g., 'Germany', 'France'
- enabled (boolean) -- for future expansion
```

## Project Structure
```
/app
  /page.tsx                    # Homepage with search
  /api
    /shops
      /search/route.ts         # Search endpoint
      /[id]/route.ts           # Get shop details
/components
  /SearchFilters.tsx           # Country checkboxes
  /ShopList.tsx                # Display search results
  /ShopCard.tsx                # Individual shop card
  /MapView.tsx                 # Google Maps integration
  /ui                          # Reusable components (Button, Input, etc.)
/lib
  /supabase.ts                 # Supabase client
  /google-places.ts            # Google Places API functions
  /schemas
    /shop.ts                   # Zod schemas for shop data
/types
  /index.ts                    # TypeScript interfaces
```

## Zod Schemas

### Shop Schema
```typescript
import { z } from 'zod';

export const shopSchema = z.object({
  id: z.string().uuid(),
  place_id: z.string(),
  name: z.string().min(1),
  address: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  phone: z.string().nullable(),
  website: z.string().url().nullable(),
  opening_hours: z.array(z.string()).nullable(),
  country_code: z.string().length(2),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

export const searchParamsSchema = z.object({
  countries: z.array(z.string().length(2)),
  query: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  radius: z.number().min(1000).max(100000).default(50000),
});
```

## API Integration

### Google Places API
- Use Places API (New) for best pricing
- Required API calls:
  1. **Text Search:** Find shops by country/location
  2. **Place Details:** Get full shop information
  3. **Maps JavaScript API:** For map display

### Environment Variables
```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_maps_key
GOOGLE_PLACES_API_KEY=your_places_key (server-side only)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_key
```

## User Flow

1. User lands on homepage
2. Sees search interface with:
   - Country checkboxes (Europe map visual optional)
   - Text input for city/address
   - "Search Near Me" button
   - "Search" button (primary-orange background, white text)
3. User selects countries and clicks Search
4. Results display as cards in a grid/list
5. Each card shows shop info with "View on Map" button
6. Clicking "View on Map" opens Google Maps modal/section
7. User can call shop (mobile) or visit website

## Key Implementation Details

### Country Checkboxes
- Group by region (Western Europe, Eastern Europe, etc.)
- Show country flag emoji or small icon
- "Select All" / "Deselect All" options
- Responsive: 2 columns mobile, 3 tablet, 4+ desktop

### Shop Cards
- Shadow on hover
- Clickable entire card (expands details)
- Prominent "View on Map" button (primary-yellow)
- Phone number as clickable link: `tel:+123456789`
- Opening hours: show if open now (green dot) or closed (red dot)

### Map Implementation
- Use `@googlemaps/js-api-loader`
- Show single shop or multiple markers
- Custom marker colors using primary-orange
- Info window on marker click
- "Get Directions" link opens Google Maps app/website

### Performance Optimization
- Cache Google Places API responses in Supabase
- Implement debounced search (500ms)
- Lazy load map component
- Use Next.js Image for any images
- Implement pagination (20 results per page)

## Accessibility Requirements
- All interactive elements keyboard accessible
- ARIA labels on checkboxes and buttons
- Focus visible states on all interactive elements
- Screen reader announcements for search results
- Alt text for any images

## Error Handling
- Show user-friendly messages for:
  - No results found
  - API failures
  - Geolocation denied
  - Network errors
- Retry mechanism for failed API calls
- Loading states for all async operations

## Initial Countries to Support
UK, Germany, France, Spain, Italy, Netherlands, Belgium, Austria, Switzerland, Portugal, Poland, Czech Republic, Ireland, Sweden, Denmark, Norway, Finland

## Future Considerations (Not MVP)
- User reviews
- Shop owner accounts
- Favorite shops
- Multi-language support
- Price estimates
- Appointment booking