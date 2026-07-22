/*
 * components/ProtectedRoute.tsx - Componente de proteccion de rutas.
 * Verifica que el usuario este autenticado (token en localStorage).
 * Si se especifica requiredRole, verifica que el usuario tenga ese rol.
 * Redirige a /login si no hay autenticacion o a /products si no tiene el rol.
 */

import { useContext } from 'react';
import { Navigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import type { ReactNode } from 'react';

interface Props {
  children: ReactNode;
  requiredRole?: string;
}

function ProtectedRoute({ children, requiredRole }: Props) {
  const { user, isAuthenticated } = useContext(AuthContext);
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!isAuthenticated) {
    return <div className="loading">Cargando...</div>;
  }

  if (requiredRole && user?.role !== requiredRole) {
    return <Navigate to="/products" replace />;
  }

  return <>{children}</>;
}

export default ProtectedRoute;
