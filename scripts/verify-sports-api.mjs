// Live contract probe only; never imported by the app or Jest fixtures.
// Run once, then allow the public API's rate-limit window before repeating.
const base = 'https://www.thesportsdb.com/api/v1/json/123/';
const paths = [
  'search_all_teams.php?l=English%20Premier%20League',
  'searchteams.php?t=Arsenal',
  'searchteams.php?t=Chelsea',
  'lookupteam.php?id=133604',
  'lookupteam.php?id=133613',
  'lookupteam.php?id=999999999',
  'all_leagues.php',
  'search_all_teams.php?l=NBA',
  'search_all_teams.php?l=NFL',
  'search_all_teams.php?l=NHL',
  'search_all_teams.php?l=Indian%20Premier%20League',
  'lookupvenue.php?id=15528',
];
for (const path of paths) {
  try {
    const response = await fetch(base + path, { signal: AbortSignal.timeout(20000) });
    const body = await response.text();
    let data;
    try {
      data = JSON.parse(body);
    } catch {
      /* HTML errors remain summarized. */
    }
    const first = data?.teams?.[0] ?? data?.leagues?.[0] ?? data?.venues?.[0];
    console.log(
      JSON.stringify({
        path,
        status: response.status,
        cors: response.headers.get('access-control-allow-origin'),
        keys: data && Object.keys(data),
        count: data?.teams?.length ?? data?.leagues?.length ?? data?.venues?.length,
        sample:
          first &&
          Object.fromEntries(
            Object.entries(first).filter(([key]) =>
              [
                'idTeam',
                'strTeam',
                'idLeague',
                'strLeague',
                'strSport',
                'strCountry',
                'idVenue',
                'strVenue',
                'strStadium',
                'intCapacity',
                'intStadiumCapacity',
                'intFormedYear',
              ].includes(key),
            ),
          ),
        names: data?.teams?.map((team) => team.strTeam),
        fieldNames: first && Object.keys(first),
        error: data ? undefined : body.slice(0, 80),
      }),
    );
    if (response.status === 429) {
      console.error('Rate limit reached. Wait at least a minute before another probe.');
      process.exitCode = 1;
      break;
    }
  } catch (error) {
    console.error(JSON.stringify({ path, error: error.message }));
    process.exitCode = 1;
  }
}
