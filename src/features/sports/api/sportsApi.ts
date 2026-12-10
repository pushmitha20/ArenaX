import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { env } from '../../../shared/constants/env';

const fetchQuery = fetchBaseQuery({ baseUrl: env.sportsApiUrl, timeout: 15000 });
const configuredBaseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = (
  args,
  api,
  options,
) => {
  if (!env.sportsApiUrl) {
    return {
      error: {
        status: 'CUSTOM_ERROR',
        error: 'Sports service is not configured. Connect the API in Phase 3.',
      },
    };
  }
  return fetchQuery(args, api, options);
};

// Deliberately no invented endpoints or live requests in Phase 1.
export const sportsApi = createApi({
  reducerPath: 'sportsApi',
  baseQuery: configuredBaseQuery,
  tagTypes: ['Team', 'League'],
  endpoints: () => ({}),
});
