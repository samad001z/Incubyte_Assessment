import { Navigate, Outlet } from 'react-router';

export function RequireLogin() {
  return localStorage.getItem('token') ? <Outlet /> : <Navigate to="/login" replace />;
}
