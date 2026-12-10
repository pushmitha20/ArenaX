import { DEMO_ACCOUNT, type AuthUser } from './api/authApi';

// Presentation only: retain the provider account identity for authentication
// and saved-team ownership, while personalizing the student's demo profile.
export function userDisplayProfile(user: AuthUser | null): AuthUser | null {
  if (user?.id !== 1 || user.username !== DEMO_ACCOUNT.username) return user;
  return {
    ...user,
    firstName: 'Pushmitha',
    lastName: 'Vigneswaran',
    email: 'vpushmitha20@gmail.com',
  };
}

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
