import AsyncStorage from '@react-native-async-storage/async-storage';
import { z } from 'zod';
import type { FavouriteTeam } from '../types/favourite';
import { safeWebUrl } from '../../sports/utils/webUrl';

const summarySchema = z.object({
  id: z.string().regex(/^[1-9]\d{0,11}$/),
  name: z.string().trim().min(1),
  sport: z.string().optional(),
  country: z.string().optional(),
  league: z.string().optional(),
  badgeUrl: z
    .string()
    .optional()
    .transform((value) => safeWebUrl(value)),
});
const collectionSchema = z.object({ version: z.literal(1), teams: z.array(summarySchema) });
export function favouritesKey(ownerId: string): string {
  if (!/^[1-9]\d*$/.test(ownerId)) throw new Error('A valid signed-in account is required.');
  return `@arenax/favourites/v1/${ownerId}`;
}
export function createFavouritesStorage(
  storage: Pick<typeof AsyncStorage, 'getItem' | 'setItem'> = AsyncStorage,
) {
  const queues = new Map<string, Promise<unknown>>();
  function serial<T>(ownerId: string, operation: () => Promise<T>): Promise<T> {
    const previous = queues.get(ownerId) ?? Promise.resolve();
    const next = previous.then(operation, operation);
    queues.set(ownerId, next);
    void next
      .finally(() => {
        if (queues.get(ownerId) === next) queues.delete(ownerId);
      })
      .catch(() => undefined);
    return next;
  }
  return {
    read(ownerId: string): Promise<FavouriteTeam[]> {
      return serial(ownerId, async () => {
        try {
          const raw = await storage.getItem(favouritesKey(ownerId));
          if (raw === null) return [];
          const parsed = collectionSchema.parse(JSON.parse(raw));
          return [...new Map(parsed.teams.map((team) => [team.id, team])).values()];
        } catch {
          // Preserve unreadable data until the user explicitly chooses to reset.
          throw new Error(
            'Saved favourites could not be read. Retry, or reset this account’s saved collection.',
          );
        }
      });
    },
    write(ownerId: string, teams: FavouriteTeam[]): Promise<void> {
      // Serialize an allowlisted snapshot now; later caller mutations cannot
      // change a queued write or sneak credentials into AsyncStorage.
      const snapshot = collectionSchema.safeParse({ version: 1, teams });
      if (!snapshot.success)
        return Promise.reject(new Error('These favourites could not be saved. Please try again.'));
      const serialized = JSON.stringify({
        ...snapshot.data,
        teams: [...new Map(snapshot.data.teams.map((team) => [team.id, team])).values()],
      });
      return serial(ownerId, async () => {
        try {
          await storage.setItem(favouritesKey(ownerId), serialized);
        } catch {
          throw new Error(
            'Could not save favourites on this device. Your changes are still visible; please retry saving.',
          );
        }
      });
    },
  };
}
export type FavouritesStorage = ReturnType<typeof createFavouritesStorage>;
