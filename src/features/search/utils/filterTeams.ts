import type { Team } from '../../sports/types/team';
type SearchableTeam = Pick<Team, 'name' | 'country' | 'league'>;
export function normalizeSearch(query: string): string {
  return query.trim().replace(/\s+/g, ' ').toLowerCase();
}
export function filterTeams<T extends SearchableTeam>(
  teams: readonly T[],
  query: string,
): readonly T[] {
  const normalized = normalizeSearch(query);
  if (!normalized) return teams;
  return teams.filter((team) =>
    normalizeSearch([team.name, team.country, team.league].filter(Boolean).join(' ')).includes(
      normalized,
    ),
  );
}
