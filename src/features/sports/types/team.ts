// UI model; Phase 3 maps validated API responses to this shape.
export type Team = {
  id: string;
  name: string;
  sport: string;
  country: string;
  league: string;
  badgeUrl?: string;
};
