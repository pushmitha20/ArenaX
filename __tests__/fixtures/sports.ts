// Small API-shaped fixtures for automated tests only. Never imported by src/.
export const arsenal = {
  idTeam: '133604',
  strTeam: 'Arsenal',
  strLeague: 'English Premier League',
  idLeague: '4328',
  strSport: 'Soccer',
  strCountry: 'England',
  intFormedYear: '1892',
  strStadium: 'Emirates Stadium',
  idVenue: '15528',
  strWebsite: 'www.arsenal.com',
  strBadge: 'https://r2.thesportsdb.com/images/media/team/badge/uyhbfe1612467038.png',
  strBanner: 'https://r2.thesportsdb.com/images/media/team/banner/ecl7mi1790192440.jpg',
  strFanart1: 'https://r2.thesportsdb.com/images/media/team/fanart/ouqjzl1769332470.jpg',
  strDescriptionEN: 'Fixture overview for testing team information.',
};
export const chelsea = {
  ...arsenal,
  idTeam: '133610',
  strTeam: 'Chelsea',
  strStadium: 'Stamford Bridge',
  idVenue: null,
};
export const hawks = {
  ...arsenal,
  idTeam: '134880',
  strTeam: 'Atlanta Hawks',
  strLeague: 'NBA',
  idLeague: '4387',
  strSport: 'Basketball',
  strCountry: 'United States',
  idVenue: null,
};
export const emirates = { idVenue: '15528', strVenue: 'Emirates Stadium', intCapacity: '60338' };
export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
