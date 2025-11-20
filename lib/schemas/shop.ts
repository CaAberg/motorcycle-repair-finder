import { z } from 'zod';

// Shop schema matching database structure
export const shopSchema = z.object({
  id: z.string().uuid(),
  place_id: z.string(),
  name: z.string().min(1),
  address: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  phone: z.string().nullable(),
  website: z.string().url().nullable().or(z.literal('')),
  opening_hours: z.array(z.string()).nullable(),
  country_code: z.string().length(2),
  created_at: z.string().datetime(),
  updated_at: z.string().datetime(),
});

// Schema for creating a new shop (without id and timestamps)
export const createShopSchema = z.object({
  place_id: z.string(),
  name: z.string().min(1),
  address: z.string().min(1),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  phone: z.string().nullable(),
  website: z.string().url().nullable().or(z.literal('')),
  opening_hours: z.array(z.string()).nullable(),
  country_code: z.string().length(2),
});

// Search parameters schema
export const searchParamsSchema = z.object({
  countries: z.array(z.string().length(2)).min(1, 'Select at least one country'),
  query: z.string().optional(),
  lat: z.number().optional(),
  lng: z.number().optional(),
  radius: z.number().min(1000).max(100000).default(50000),
});

// Country schema
export const countrySchema = z.object({
  id: z.string().uuid(),
  code: z.string().length(2),
  name: z.string().min(1),
  enabled: z.boolean(),
});

// Type exports from schemas
export type Shop = z.infer<typeof shopSchema>;
export type CreateShop = z.infer<typeof createShopSchema>;
export type SearchParams = z.infer<typeof searchParamsSchema>;
export type Country = z.infer<typeof countrySchema>;
