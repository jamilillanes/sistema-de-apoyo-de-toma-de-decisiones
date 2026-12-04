import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ClipboardCheck,
  Grid3X3,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  Server,
  ShieldAlert,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { RolNombre } from '../types';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
  roles: RolNombre[];
}

const NAV_ITEMS: NavItem[] = [
  {
    to: '/',
    label: 'Dashboard COE',
    icon: <LayoutDashboard size={18} />,
    roles: ['Administrador', 'Analista de Ciberseguridad', 'Comandante de Crisis'],
  },
  {
    to: '/incidentes',
    label: 'Incidentes',
    icon: <AlertTriangle size={18} />,
    roles: ['Administrador', 'Analista de Ciberseguridad', 'Comandante de Crisis'],
  },
  {
    to: '/matriz-riesgo',
    label: 'Matriz de Riesgo',
    icon: <Grid3X3 size={18} />,
    roles: ['Administrador', 'Analista de Ciberseguridad', 'Comandante de Crisis'],
  },
  {
    to: '/decisiones',
    label: 'Panel de Decisión',
    icon: <ClipboardCheck size={18} />,
    roles: ['Administrador', 'Comandante de Crisis'],
  },
  {
    to: '/activos',
    label: 'Activos Críticos',
    icon: <Server size={18} />,
    roles: ['Administrador', 'Analista de Ciberseguridad'],
  },
  {
    to: '/bitacora',
    label: 'Bitácora',
    icon: <History size={18} />,
    roles: ['Administrador', 'Comandante de Crisis'],
  },
  {
    to: '/usuarios',
    label: 'Usuarios y Roles',
    icon: <Users size={18} />,
    roles: ['Administrador'],
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const visibleItems = NAV_ITEMS.filter((item) =>
    usuario ? item.roles.includes(usuario.rol) : false
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <div
        className={`sidebar-overlay ${menuOpen ? 'open' : ''}`}
        onClick={() => setMenuOpen(false)}
      />
      <aside className={`sidebar ${menuOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <ShieldAlert size={22} color="#ffffff" />
          </div>
          <div style={{ flex: 1 }}>
            <div className="brand-title">SATD Bolivia</div>
            <div className="brand-subtitle">COE Cibernético Nacional</div>
          </div>
          {menuOpen && (
            <button
              className="mobile-menu-btn"
              onClick={() => setMenuOpen(false)}
              aria-label="Cerrar menú"
            >
              <X size={18} />
            </button>
          )}
        </div>

        <nav className="sidebar-nav" aria-label="Menú principal">
          {visibleItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMenuOpen(false)}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              {item.icon}
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          {usuario && (
            <div className="user-pill">
              <div className="user-pill-name">{usuario.nombre}</div>
              <div className="user-pill-role">{usuario.rol}</div>
            </div>
          )}
          <button type="button" className="btn btn-danger" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMenuOpen(true)}
              aria-label="Abrir menú"
            >
              <Menu size={20} />
            </button>
            <div>
              <strong style={{ color: 'var(--blue-950)', fontSize: '0.96rem' }}>
                Centro de Operaciones de Emergencia
              </strong>
            </div>
          </div>

          <div className="topbar-status">
            <Activity size={15} />
            <span>Estado Nacional: Alerta Cibernética Activa</span>
          </div>
        </header>

        <main className="content-container">{children}</main>
      </div>
    </div>
  );
}
