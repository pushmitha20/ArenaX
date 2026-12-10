import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

export type SportsApiError = {
  kind: 'network' | 'timeout' | 'server' | 'rateLimit' | 'response' | 'invalid';
  message: string;
  status?: number;
};
export function normalizeSportsError(error: FetchBaseQueryError): SportsApiError {
  if (error.status === 429 || (error.status === 'PARSING_ERROR' && error.originalStatus === 429))
    return {
      kind: 'rateLimit',
      status: 429,
      message: 'TheSportsDB request limit reached. Please wait at least a minute, then try again.',
    };
  if (error.status === 'FETCH_ERROR')
    return {
      kind: 'network',
      message: 'Could not connect to TheSportsDB. Check your internet connection and try again.',
    };
  if (error.status === 'TIMEOUT_ERROR')
    return { kind: 'timeout', message: 'TheSportsDB took too long to respond. Please try again.' };
  if (error.status === 'PARSING_ERROR')
    return {
      kind: 'response',
      message: 'TheSportsDB returned an unreadable response. Please try again later.',
    };
  return {
    kind: 'server',
    status: typeof error.status === 'number' ? error.status : undefined,
    message: 'TheSportsDB is temporarily unavailable. Please try again later.',
  };
}
export function sportsErrorMessage(error: unknown): string {
  if (
    error &&
    typeof error === 'object' &&
    'kind' in error &&
    'message' in error &&
    typeof error.message === 'string'
  )
    return error.message;
  return 'Team information could not load. Please try again.';
}
