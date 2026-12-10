// Provider-independent model. Optional facts stay absent when not supplied.
export type Team = {
  id: string;
  name: string;
  sport?: string;
  country?: string;
  league?: string;
  leagueId?: string;
  badgeUrl?: string;
  bannerUrl?: string;
  artworkUrl?: string;
  stadium?: string;
  venueId?: string;
  formedYear?: number;
  description?: string;
  websiteUrl?: string;
};
