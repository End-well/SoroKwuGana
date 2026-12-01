import type { Role } from '../types';

const RANK: Record<Role, number> = { AUTHOR: 1, ADMIN: 2, SUPER_ADMIN: 3 };

/** Returns true if `userRole` meets or exceeds `minRole` */
export function hasRole(userRole: Role | undefined, minRole: Role): boolean {
  if (!userRole) return false;
  return RANK[userRole] >= RANK[minRole];
}

/** Human-readable label */
export function roleLabel(role: Role): string {
  const MAP: Record<Role, string> = {
    AUTHOR: 'Author',
    ADMIN: 'Admin',
    SUPER_ADMIN: 'Super Admin',
  };
  return MAP[role] ?? role;
}

/** Badge colour classes for a role pill */
export function roleBadgeClass(role: Role): string {
  const MAP: Record<Role, string> = {
    SUPER_ADMIN: 'bg-violet-100 text-violet-700',
    ADMIN: 'bg-sky-100 text-sky-700',
    AUTHOR: 'bg-gray-100 text-gray-700',
  };
  return MAP[role] ?? 'bg-gray-100 text-gray-600';
}
