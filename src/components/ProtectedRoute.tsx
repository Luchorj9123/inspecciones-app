import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { firebaseUser, cargando } = useAuth();
  if (cargando) return <div className="p-8 text-center text-gray-500">Cargando…</div>;
  if (!firebaseUser) return <Navigate to="/login" replace />;
  return <>{children}</>;
}
