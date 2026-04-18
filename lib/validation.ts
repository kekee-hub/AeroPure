import { z } from 'zod';

// Schema for Coordinate validation
export const coordSchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
});

// Schema for Query validation
export const querySchema = z.object({
  q: z.string().min(1).max(100),
});
