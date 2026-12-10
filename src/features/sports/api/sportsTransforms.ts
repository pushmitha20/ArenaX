import { z } from 'zod';
import type { Team } from '../types/team';
import type { League } from '../types/league';
import type { Venue } from '../types/venue';
import { safeWebUrl } from '../utils/webUrl';

export const isTeamId = (value: unknown): value is string =>
  typeof value === 'string' && /^[1-9]\d{0,11}$/.test(value);
const id = z.string().trim().refine(isTeamId);
const text = z.preprocess(
  (value) => (typeof value === 'string' ? value.trim() || undefined : undefined),
  z.string().optional(),
);

// Field names verified against live V1 responses. Unknown provider fields are
// discarded; malformed optional values don't discard an otherwise valid team.
export const sportsDbTeamSchema = z.object({
  idTeam: id,
  strTeam: z.string().trim().min(1),
  strSport: text,
  strCountry: text,
  strLeague: text,
  idLeague: text,
  strBadge: text,
  strLogo: text,
  strBanner: text,
  strFanart1: text,
  strFanart2: text,
  strFanart3: text,
  strFanart4: text,
  strStadium: text,
  idVenue: text,
  intFormedYear: text,
  strDescriptionEN: text,
  strWebsite: text,
});
export type SportsDbTeam = z.infer<typeof sportsDbTeamSchema>;
export interface SportsDbTeamsResponse {
  teams: SportsDbTeam[] | null;
}
const leagueSchema = z.object({
  idLeague: id,
  strLeague: z.string().trim().min(1),
  strSport: text,
});
export type SportsDbLeague = z.infer<typeof leagueSchema>;
export interface SportsDbLeaguesResponse {
  leagues: SportsDbLeague[] | null;
}
const teamsEnvelope = z.object({ teams: z.array(z.unknown()).nullable() });
const leaguesEnvelope = z.object({ leagues: z.array(z.unknown()).nullable() });

function year(value?: string): number | undefined {
  if (!value || !/^\d{4}$/.test(value)) return undefined;
  const result = Number(value);
  return result >= 1000 && result <= new Date().getFullYear() ? result : undefined;
}
function teamFromProvider(raw: SportsDbTeam): Team {
  return {
    id: raw.idTeam,
    name: raw.strTeam,
    sport: raw.strSport,
    country: raw.strCountry,
    league: raw.strLeague,
    leagueId: isTeamId(raw.idLeague) ? raw.idLeague : undefined,
    badgeUrl: safeWebUrl(raw.strBadge) ?? safeWebUrl(raw.strLogo),
    bannerUrl: safeWebUrl(raw.strBanner),
    artworkUrl: [raw.strFanart1, raw.strFanart2, raw.strFanart3, raw.strFanart4]
      .map((url) => safeWebUrl(url))
      .find(Boolean),
    stadium: raw.strStadium,
    venueId: isTeamId(raw.idVenue) ? raw.idVenue : undefined,
    formedYear: year(raw.intFormedYear),
    description: raw.strDescriptionEN?.replace(/\r\n/g, '\n'),
    websiteUrl: safeWebUrl(raw.strWebsite, true),
  };
}

export function normalizeTeamsResponse(input: unknown): Team[] {
  const rows = teamsEnvelope.parse(input).teams ?? [];
  const unique = new Map<string, Team>();
  for (const row of rows) {
    const parsed = sportsDbTeamSchema.safeParse(row);
    if (parsed.success && !unique.has(parsed.data.idTeam))
      unique.set(parsed.data.idTeam, teamFromProvider(parsed.data));
  }
  // Distinguish a broken provider schema from a legitimate empty collection.
  if (rows.length && !unique.size) throw new Error('No valid team records in response.');
  return [...unique.values()];
}

export function normalizeTeamResponse(input: unknown, teamId: string): Team | null {
  return normalizeTeamsResponse(input).find((team) => team.id === teamId) ?? null;
}

export function normalizeLeaguesResponse(input: unknown): League[] {
  const rows = leaguesEnvelope.parse(input).leagues ?? [];
  const unique = new Map<string, League>();
  for (const row of rows) {
    const parsed = leagueSchema.safeParse(row);
    if (parsed.success && !unique.has(parsed.data.idLeague)) {
      const value = parsed.data;
      unique.set(value.idLeague, {
        id: value.idLeague,
        name: value.strLeague,
        sport: value.strSport,
      });
    }
  }
  if (rows.length && !unique.size) throw new Error('No valid league records in response.');
  return [...unique.values()];
}

// Current team records reference idVenue instead of carrying capacity.
// The separately verified free venue lookup returns venues[].intCapacity.
const venueSchema = z.object({ idVenue: id, strVenue: text, intCapacity: text });
export interface SportsDbVenuesResponse {
  venues: z.infer<typeof venueSchema>[] | null;
}
export function normalizeVenueResponse(input: unknown, venueId: string): Venue | null {
  const rows = z.object({ venues: z.array(z.unknown()).nullable() }).parse(input).venues ?? [];
  for (const row of rows) {
    const parsed = venueSchema.safeParse(row);
    if (!parsed.success || parsed.data.idVenue !== venueId) continue;
    const raw = parsed.data;
    const capacity =
      raw.intCapacity && /^\d+(,\d{3})*$/.test(raw.intCapacity)
        ? Number(raw.intCapacity.replace(/,/g, ''))
        : 0;
    return {
      id: raw.idVenue,
      name: raw.strVenue,
      capacity: Number.isSafeInteger(capacity) && capacity > 0 ? capacity : undefined,
    };
  }
  return null;
}
