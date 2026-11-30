import { ReactNode } from 'react';
import { useAuth } from '../context/AuthContext';
import { hasRole } from '../lib/roles';
import type { Role } from '../types';

interface Props {
  minRole: Role;
  children: ReactNode;
  fallback?: ReactNode;
}

export default function RoleGuard({ minRole, children, fallback }: Props) {
  const { user } = useAuth();
  if (!hasRole(user?.role, minRole)) {
    return fallback ? (
      <>{fallback}</>
    ) : (
      <div className="flex flex-col items-center justify-center min-h-[40vh] text-center px-4">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-xl font-black text-gray-900 mb-2">Access Restricted</h2>
        <p className="text-gray-500 text-sm max-w-xs">
          You don't have permission to view this page. Contact a Super Admin to upgrade your role.
        </p>
      </div>
    );
  }
  return <>{children}</>;
}
