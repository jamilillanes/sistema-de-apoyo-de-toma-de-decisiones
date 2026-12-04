import React from 'react';
import { Navigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RolNombre } from '../types';

interface ProtectedRouteProps {
  children: React.ReactElement;
  rolesPermitidos?: RolNombre[];
}

export function ProtectedRoute({ children, rolesPermitidos }: ProtectedRouteProps) {
  const { usuario, loading } = useAuth();

  if (loading) {
    return (
      <div className="loading-box" style={{ minHeight: '100vh' }}>
        <Loader2 size={24} className="spin" />
        <span>Verificando sesión segura...</span>
      </div>
    );
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (rolesPermitidos && !rolesPermitidos.includes(usuario.rol)) {
    return (
      <div className="content-container">
        <div className="alert alert-error">
          <div>
            <strong>Acceso restringido:</strong> Tu rol ({usuario.rol}) no tiene permisos para
            acceder a este módulo.
          </div>
        </div>
      </div>
    );
  }

  return children;
}
