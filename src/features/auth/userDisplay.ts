import type { AuthUser } from './api/authApi';

export function userDisplayName(user: AuthUser | null): string {
  return (
    [user?.firstName?.trim(), user?.lastName?.trim()].filter(Boolean).join(' ') ||
    user?.username ||
    'ArenaX athlete'
  );
}

export function userInitials(user: AuthUser | null): string {
  const names = [user?.firstName?.trim(), user?.lastName?.trim()].filter(Boolean);
  return names.length
    ? names
        .map((name) => Array.from(name!)[0])
        .join('')
        .toUpperCase()
    : Array.from(user?.username || 'AX')
        .slice(0, 2)
        .join('')
        .toUpperCase();
}
