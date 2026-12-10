import { Linking } from 'react-native';
import { arsenal, chelsea, emirates } from './fixtures/sports';
import {
  normalizeTeamsResponse,
  normalizeTeamResponse,
  normalizeLeaguesResponse,
  normalizeVenueResponse,
  isTeamId,
} from '../src/features/sports/api/sportsTransforms';
import { normalizeSportsError } from '../src/features/sports/api/sportsErrors';
import { safeWebUrl } from '../src/features/sports/utils/webUrl';
import { openWebLink } from '../src/features/sports/utils/openWebLink';

it('maps the actual current provider fields to the normalized team model', () => {
  expect(normalizeTeamsResponse({ teams: [arsenal] })[0]).toMatchObject({
    id: '133604',
    name: 'Arsenal',
    sport: 'Soccer',
    country: 'England',
    league: 'English Premier League',
    badgeUrl: arsenal.strBadge,
    bannerUrl: arsenal.strBanner,
    artworkUrl: arsenal.strFanart1,
    formedYear: 1892,
    stadium: 'Emirates Stadium',
    websiteUrl: 'https://www.arsenal.com/',
  });
});
it('preserves valid identity while hiding missing or malformed optional facts', () => {
  const team = normalizeTeamsResponse({
    teams: [
      {
        idTeam: '123',
        strTeam: ' Minimal ',
        strLeague: null,
        strCountry: false,
        strSport: '',
        strBadge: 'javascript:bad',
        strWebsite: 'data:text/plain,bad',
        intFormedYear: '0',
      },
    ],
  })[0];
  expect(team).toMatchObject({ id: '123', name: 'Minimal' });
  expect(team?.country).toBeUndefined();
  expect(team?.sport).toBeUndefined();
  expect(team?.badgeUrl).toBeUndefined();
  expect(team?.websiteUrl).toBeUndefined();
  expect(team?.formedYear).toBeUndefined();
});
it('drops invalid team records, deduplicates IDs and preserves API ordering', () => {
  const teams = normalizeTeamsResponse({
    teams: [
      null,
      { idTeam: 'bad', strTeam: 'Bad' },
      { idTeam: '123', strTeam: '' },
      arsenal,
      { ...arsenal, strTeam: 'Duplicate' },
      chelsea,
    ],
  });
  expect(teams.map((team) => team.id)).toEqual(['133604', '133610']);
  expect(teams[0]?.name).toBe('Arsenal');
});
it('distinguishes empty/null collections from malformed provider responses', () => {
  expect(normalizeTeamsResponse({ teams: null })).toEqual([]);
  expect(normalizeTeamsResponse({ teams: [] })).toEqual([]);
  expect(() => normalizeTeamsResponse({ unrelated: [] })).toThrow();
  expect(() => normalizeTeamsResponse({ teams: [{ wrong: 'schema' }] })).toThrow();
});
it('does not return another team for the requested ID', () => {
  expect(normalizeTeamResponse({ teams: [arsenal] }, '133610')).toBeNull();
  expect(normalizeTeamResponse({ teams: null }, '133604')).toBeNull();
});
it('uses safe fallback artwork and normalizes paragraph line endings', () => {
  const team = normalizeTeamsResponse({
    teams: [
      {
        ...arsenal,
        strBadge: null,
        strLogo: 'https://example.com/logo.png',
        strFanart1: 'bad',
        strFanart2: 'https://example.com/art.jpg',
        strDescriptionEN: ' One\r\n\r\nTwo ',
      },
    ],
  })[0];
  expect(team?.badgeUrl).toBe('https://example.com/logo.png');
  expect(team?.artworkUrl).toBe('https://example.com/art.jpg');
  expect(team?.description).toBe('One\n\nTwo');
});
it('normalizes and deduplicates league records and handles null leagues', () => {
  const league = { idLeague: '4328', strLeague: 'English Premier League', strSport: 'Soccer' };
  expect(normalizeLeaguesResponse({ leagues: [null, league, league] })).toEqual([
    { id: '4328', name: 'English Premier League', sport: 'Soccer' },
  ]);
  expect(normalizeLeaguesResponse({ leagues: null })).toEqual([]);
});
it('reads stadium capacity only from the verified venue field and hides invalid capacity', () => {
  expect(normalizeVenueResponse({ venues: [emirates] }, '15528')).toEqual({
    id: '15528',
    name: 'Emirates Stadium',
    capacity: 60338,
  });
  expect(
    normalizeVenueResponse({ venues: [{ ...emirates, intCapacity: 'unknown' }] }, '15528')
      ?.capacity,
  ).toBeUndefined();
  expect(normalizeVenueResponse({ venues: null }, '15528')).toBeNull();
});
it.each([undefined, '', '0', 'abc', '../133604', '133604?x=1'])('rejects invalid IDs: %s', (id) => {
  expect(isTeamId(id)).toBe(false);
});
it.each([
  'javascript:alert(1)',
  'file:///private',
  'mailto:test@example.com',
  'https://name:password@example.com',
  '//example.com',
  'https://exa mple.com',
  'https:\\example.com',
])('rejects unsafe external links: %s', (url) => {
  expect(safeWebUrl(url, true)).toBeUndefined();
});
it('opens only validated HTTP(S) website links and handles platform errors', async () => {
  const open = jest.spyOn(Linking, 'openURL').mockResolvedValue(undefined);
  try {
    await openWebLink('https://www.arsenal.com');
    expect(open).toHaveBeenCalledWith('https://www.arsenal.com/');
    await expect(openWebLink('javascript:bad')).rejects.toThrow('not valid');
    expect(open).toHaveBeenCalledTimes(1);
    open.mockRejectedValueOnce(new Error('platform failure'));
    await expect(openWebLink('https://example.com')).rejects.toThrow('Could not open');
  } finally {
    open.mockRestore();
  }
});
it('normalizes HTML rate-limit responses as rate limits rather than JSON parse failures', () => {
  expect(
    normalizeSportsError({
      status: 'PARSING_ERROR',
      originalStatus: 429,
      data: '<html>',
      error: 'parse failed',
    }).kind,
  ).toBe('rateLimit');
  expect(normalizeSportsError({ status: 'FETCH_ERROR', error: 'offline' }).kind).toBe('network');
  expect(normalizeSportsError({ status: 'TIMEOUT_ERROR', error: 'timeout' }).kind).toBe('timeout');
});
