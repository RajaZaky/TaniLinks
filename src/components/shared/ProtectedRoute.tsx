import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useAuth } from '../../hooks/useAuth';
import type { UserRole } from '../../types/models';
import { ROUTES } from '../../config/routes';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
  children?: React.ReactNode;
}

export function ProtectedRoute({ allowedRoles, children }: ProtectedRouteProps) {
  // Call useAuth() here so initAuth() always runs even while the loading spinner
  // is showing. Without this, Sidebar (inside AppLayout) never mounts, so initAuth()
  // never runs, and isLoading stays true forever → blank page on page reload.
  useAuth();

  const { isAuthenticated, user, isLoading } = useAuthStore();

  if (isLoading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: '#f8fafc' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🌿</div>
          <p style={{ color: '#64748b', fontSize: 14 }}>Memuat...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const roleRoutes: Record<UserRole, string> = {
      petani: ROUTES.PETANI_DASHBOARD,
      pengepul: ROUTES.BUYER_DASHBOARD,
      buyer: ROUTES.BUYER_DASHBOARD,
      driver: ROUTES.DRIVER_DASHBOARD,
    };
    return <Navigate to={roleRoutes[user.role] ?? ROUTES.HOME} replace />;
  }

  return children ? <>{children}</> : <Outlet />;
}
