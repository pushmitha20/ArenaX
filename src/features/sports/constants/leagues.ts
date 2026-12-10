import type { League } from '../types/league';

// Curated discovery entry points, not substitute team data. These league names
// are verified directly: all_leagues.php only returns ten soccer leagues free.
export const DEFAULT_LEAGUE = 'English Premier League';
export const DISCOVERY_LEAGUES: (Pick<League, 'name' | 'sport'> & { label: string })[] = [
  { name: DEFAULT_LEAGUE, label: 'Premier League', sport: 'Soccer' },
  { name: 'NBA', label: 'NBA', sport: 'Basketball' },
  { name: 'NFL', label: 'NFL', sport: 'American Football' },
  { name: 'NHL', label: 'NHL', sport: 'Ice Hockey' },
  { name: 'Indian Premier League', label: 'IPL', sport: 'Cricket' },
];
