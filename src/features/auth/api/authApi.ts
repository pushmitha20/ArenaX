import { z } from 'zod';
import type { LoginValues, RegisterValues } from '../validation/authSchemas';

// /auth/me also returns passwords and bank details. Strip all unneeded fields
// before anything can reach Redux or the UI.
export const userSchema = z.object({
  id: z.number().int().positive(),
  username: z.string().min(1),
  firstName: z.string().nullish(),
  lastName: z.string().nullish(),
  email: z.string().nullish(),
});
export const tokensSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
});
const loginResponseSchema = userSchema.extend(tokensSchema.shape);
export type AuthUser = z.infer<typeof userSchema>;
export type SessionTokens = z.infer<typeof tokensSchema>;
export type AuthErrorKind =
  'credentials' | 'unauthorized' | 'network' | 'server' | 'response' | 'storage';

export class AuthError extends Error {
  constructor(
    public readonly kind: AuthErrorKind,
    message: string,
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export function authErrorMessage(error: unknown): string {
  // Never forward raw transport, validation or native errors (may contain secrets).
  return error instanceof AuthError ? error.message : 'Something went wrong. Please try again.';
}

async function request<T>(path: string, options: RequestInit, schema: z.ZodType<T>): Promise<T> {
  const abort = new AbortController();
  const timeout = setTimeout(() => abort.abort(), 15000);
  try {
    const response = await fetch(`https://dummyjson.com${path}`, {
      ...options,
      credentials: 'omit',
      signal: abort.signal,
      headers: { 'Content-Type': 'application/json', ...options.headers },
    });
    if (!response.ok) {
      if (path === '/auth/login' && (response.status === 400 || response.status === 401)) {
        throw new AuthError(
          'credentials',
          'Incorrect username or password. DummyJSON registration is simulated, so newly registered credentials cannot sign in. Select "Use public demo credentials", then tap "Sign In".',
        );
      }
      if (
        response.status === 401 ||
        response.status === 403 ||
        (path === '/auth/refresh' && response.status === 400)
      ) {
        throw new AuthError('unauthorized', 'Your session has expired. Please sign in again.');
      }
      throw new AuthError(
        'server',
        response.status >= 500
          ? 'DummyJSON is temporarily unavailable. Please try again later.'
          : 'DummyJSON could not complete this request. Please try again.',
      );
    }
    let body: unknown;
    try {
      body = await response.json();
    } catch {
      throw new AuthError(
        'response',
        'DummyJSON returned an unreadable response. Please try again.',
      );
    }
    const parsed = schema.safeParse(body);
    if (!parsed.success)
      throw new AuthError(
        'response',
        'DummyJSON returned an unexpected response. Please try again.',
      );
    return parsed.data;
  } catch (error) {
    if (error instanceof AuthError) throw error;
    throw new AuthError(
      'network',
      'Could not connect to DummyJSON. Check your internet connection and try again.',
    );
  } finally {
    clearTimeout(timeout);
  }
}

const post = (body: unknown): RequestInit => ({ method: 'POST', body: JSON.stringify(body) });
export const DEMO_ACCOUNT = { username: 'emilys', password: 'emilyspass' } as const;

// Outside RTK Query: request arguments and cached results must never retain
// passwords or tokens in Redux / Redux DevTools.
export const authApi = {
  async login(values: LoginValues) {
    const result = await request(
      '/auth/login',
      post({ ...values, expiresInMins: 30 }),
      loginResponseSchema,
    );
    return { user: userSchema.parse(result), tokens: tokensSchema.parse(result) };
  },
  async me(accessToken: string): Promise<AuthUser> {
    return request('/auth/me', { headers: { Authorization: `Bearer ${accessToken}` } }, userSchema);
  },
  async refresh(refreshToken: string): Promise<SessionTokens> {
    return request('/auth/refresh', post({ refreshToken, expiresInMins: 30 }), tokensSchema);
  },
  async register(values: RegisterValues): Promise<AuthUser> {
    const { firstName, lastName, username, email, password } = values;
    return request(
      '/users/add',
      post({ firstName, lastName, username, email, password }),
      userSchema,
    );
  },
};
