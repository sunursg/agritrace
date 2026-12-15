import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common/UiStates';

export function GuestRoute() {
  const { isAuthenticated, user, loading, getHomeRouteForUser } = useAuth();

  if (loading) return <LoadingSpinner fullScreen label="Memeriksa sesi akun..." />;
  if (isAuthenticated && user) {
    return <Navigate to={getHomeRouteForUser(user)} replace />;
  }
  return <Outlet />;
}

export function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, loading, getHomeRouteForUser } = useAuth();

  if (loading) return <LoadingSpinner fullScreen label="Memuat sesi pengguna..." />;
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getHomeRouteForUser(user)} replace />;
  }
  return <Outlet />;
}

export function VerifiedFarmerRoute() {
  const { user, loading } = useAuth();

  if (loading) return <LoadingSpinner fullScreen label="Memverifikasi status akun..." />;
  if (!user || user.role !== 'PETANI') {
    return <Navigate to="/login" replace />;
  }
  if (user.status !== 'ACTIVE') {
    return <Navigate to="/petani/status-verifikasi" replace />;
  }
  return <Outlet />;
}
