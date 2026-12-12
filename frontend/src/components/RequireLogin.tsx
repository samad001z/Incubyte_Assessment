import { Navigate, Outlet } from 'react-router';
import { useToken } from '../lib/session';

export function RequireLogin() {
  return useToken() ? <Outlet /> : <Navigate to="/login" replace />;
}
