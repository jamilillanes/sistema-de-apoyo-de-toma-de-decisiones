import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { AssetsPage } from './pages/AssetsPage';
import { AuditLogPage } from './pages/AuditLogPage';
import { DashboardPage } from './pages/DashboardPage';
import { DecisionsPage } from './pages/DecisionsPage';
import { IncidentsPage } from './pages/IncidentsPage';
import { LoginPage } from './pages/LoginPage';
import { RiskMatrixPage } from './pages/RiskMatrixPage';
import { UsersPage } from './pages/UsersPage';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout>
              <DashboardPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/incidentes"
        element={
          <ProtectedRoute>
            <Layout>
              <IncidentsPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/matriz-riesgo"
        element={
          <ProtectedRoute>
            <Layout>
              <RiskMatrixPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/decisiones"
        element={
          <ProtectedRoute rolesPermitidos={['Administrador', 'Comandante de Crisis']}>
            <Layout>
              <DecisionsPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/activos"
        element={
          <ProtectedRoute rolesPermitidos={['Administrador', 'Analista de Ciberseguridad']}>
            <Layout>
              <AssetsPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/bitacora"
        element={
          <ProtectedRoute rolesPermitidos={['Administrador', 'Comandante de Crisis']}>
            <Layout>
              <AuditLogPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/usuarios"
        element={
          <ProtectedRoute rolesPermitidos={['Administrador']}>
            <Layout>
              <UsersPage />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <AppRoutes />
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
