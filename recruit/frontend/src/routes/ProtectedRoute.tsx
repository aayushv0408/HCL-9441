import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Role } from '../types/auth.types';

interface ProtectedRouteProps {
  allowedRoles?: Role[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-5 py-16">
        <div className="glass-panel flex items-center justify-center gap-3 rounded-2xl p-8 font-mono-tech text-xs font-semibold uppercase tracking-[0.18em] text-cyan-300">
          <span className="h-2 w-2 animate-ping rounded-full bg-cyan-400" />
          VERIFYING SESSION TOKEN...
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={user.role === 'HR' ? '/hr/dashboard' : '/'} replace />;
  }

  return <Outlet />;
}
