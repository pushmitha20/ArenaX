import type { Team } from '../../sports/types/team';
export type FavouriteTeam = Pick<Team, 'id' | 'name' | 'sport' | 'country' | 'league' | 'badgeUrl'>;
export function favouriteSummary(team: Team): FavouriteTeam {
  const { id, name, sport, country, league, badgeUrl } = team;
  return { id, name, sport, country, league, badgeUrl };
}
