import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router';
import { api } from '../lib/api';

/** Keeps the admin pages out of sight. The API is what actually enforces admin access. */
export function RequireAdmin() {
  const [isAdmin, setIsAdmin] = useState<boolean>();

  useEffect(() => {
    api<{ role: string }>('/auth/me').then(
      (user) => setIsAdmin(user.role === 'ADMIN'),
      () => setIsAdmin(false),
    );
  }, []);

  if (isAdmin === undefined) return null;
  return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
}
