import { z } from 'zod';

const environmentSchema = z.object({
  sportsApiUrl: z.url().optional(),
});

// Access EXPO_PUBLIC values directly so Expo can inline them at bundle time.
export const env = environmentSchema.parse({
  sportsApiUrl: process.env.EXPO_PUBLIC_SPORTS_API_URL || undefined,
});
