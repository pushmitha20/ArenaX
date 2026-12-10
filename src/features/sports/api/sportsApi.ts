import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
} from '@reduxjs/toolkit/query/react';
import { env } from '../../../shared/constants/env';
import type { Team } from '../types/team';
import type { League } from '../types/league';
import type { Venue } from '../types/venue';
import {
  normalizeLeaguesResponse,
  normalizeTeamResponse,
  normalizeTeamsResponse,
  isTeamId,
  normalizeVenueResponse,
} from './sportsTransforms';
import { normalizeSportsError, type SportsApiError } from './sportsErrors';

export const SPORTS_API_BASE_URL = 'https://www.thesportsdb.com/api/v1/json/123/';
const fetchQuery = fetchBaseQuery({
  baseUrl: env.sportsApiUrl ?? SPORTS_API_BASE_URL,
  timeout: 15000,
  credentials: 'omit',
});
const sportsBaseQuery: BaseQueryFn<FetchArgs, unknown, SportsApiError> = async (
  args,
  api,
  options,
) => {
  const result = await fetchQuery(args, api, options);
  return result.error ? { error: normalizeSportsError(result.error) } : { data: result.data };
};
function transformed<T>(
  result: { data?: unknown; error?: SportsApiError },
  map: (input: unknown) => T,
): { data: T } | { error: SportsApiError } {
  if (result.error) return { error: result.error };
  try {
    return { data: map(result.data) };
  } catch {
    return {
      error: {
        kind: 'response',
        message: 'TheSportsDB returned unexpected data. Please try again later.',
      },
    };
  }
}
const invalid = (message: string): { error: SportsApiError } => ({
  error: { kind: 'invalid', message },
});

// Normalized results and errors enter RTK Query; presentation components never
// fetch provider data directly. No automatic retries against the shared free key.
export const sportsApi = createApi({
  reducerPath: 'sportsApi',
  baseQuery: sportsBaseQuery,
  tagTypes: ['Team', 'League', 'Venue'],
  keepUnusedDataFor: 300,
  refetchOnMountOrArgChange: 120,
  endpoints: (build) => ({
    getTeamsByLeague: build.query<Team[], string>({
      queryFn: async (league, _api, _options, baseQuery) => {
        if (!league.trim()) return invalid('Choose a league to discover teams.');
        return transformed(
          await baseQuery({ url: 'search_all_teams.php', params: { l: league.trim() } }),
          normalizeTeamsResponse,
        );
      },
      providesTags: (teams = []) => teams.map((team) => ({ type: 'Team', id: team.id })),
    }),
    getTeam: build.query<Team | null, string>({
      queryFn: async (teamId, _api, _options, baseQuery) => {
        if (!isTeamId(teamId))
          return invalid('This team ID is invalid. Return to discovery and choose a team.');
        const result = await baseQuery({ url: 'lookupteam.php', params: { id: teamId } });
        if (result.error?.status === 404) return { data: null };
        return transformed(result, (input) => normalizeTeamResponse(input, teamId));
      },
      keepUnusedDataFor: 600,
      providesTags: (_team, _error, id) => [{ type: 'Team', id }],
    }),
    searchTeams: build.query<Team[], string>({
      queryFn: async (name, _api, _options, baseQuery) => {
        if (!name.trim()) return invalid('Enter a team name.');
        return transformed(
          await baseQuery({ url: 'searchteams.php', params: { t: name.trim() } }),
          normalizeTeamsResponse,
        );
      },
      providesTags: (teams = []) => teams.map((team) => ({ type: 'Team', id: team.id })),
    }),
    getLeagues: build.query<League[], void>({
      queryFn: async (_arg, _api, _options, baseQuery) =>
        transformed(await baseQuery({ url: 'all_leagues.php' }), normalizeLeaguesResponse),
      keepUnusedDataFor: 3600,
      providesTags: ['League'],
    }),
    getVenue: build.query<Venue | null, string>({
      queryFn: async (venueId, _api, _options, baseQuery) => {
        if (!isTeamId(venueId)) return invalid('The stadium ID is invalid.');
        return transformed(
          await baseQuery({ url: 'lookupvenue.php', params: { id: venueId } }),
          (input) => normalizeVenueResponse(input, venueId),
        );
      },
      keepUnusedDataFor: 600,
      providesTags: (_venue, _error, id) => [{ type: 'Venue', id }],
    }),
  }),
});
export const {
  useGetTeamsByLeagueQuery,
  useGetTeamQuery,
  useSearchTeamsQuery,
  useGetLeaguesQuery,
  useGetVenueQuery,
} = sportsApi;
