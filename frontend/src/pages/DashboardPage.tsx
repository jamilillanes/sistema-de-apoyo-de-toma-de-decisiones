import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  AlertTriangle,
  ArrowRight,
  CheckSquare,
  Loader2,
  ServerCrash,
  ShieldCheck,
} from 'lucide-react';
import { apiFetch } from '../api/client';
import { RiskBadge } from '../components/RiskBadge';
import { useAuth } from '../context/AuthContext';
import {
  DashboardSummary,
  ESTADO_INCIDENTE_LABELS,
  NivelRiesgo,
  SECTOR_LABELS,
  TIPO_ATAQUE_LABELS,
} from '../types';

export function DashboardPage() {
  const { usuario } = useAuth();
  const [data, setData] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch<DashboardSummary>('/dashboard');
        setData(res);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar el dashboard.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return (
      <div className="loading-box">
        <Loader2 size={24} className="spin" />
        <span>Cargando tablero estratégico del COE...</span>
      </div>
    );
  }

  if (error || !data) {
    return <div className="alert alert-error">{error || 'Sin datos disponibles.'}</div>;
  }

  const maxSector = Math.max(1, ...data.porSector.map((s) => s.total));
  const totalInc = Math.max(1, data.kpis.totalIncidentes);

  const riskRows: Array<{ nivel: NivelRiesgo; label: string; color: string }> = [
    { nivel: 'Critico', label: 'Crítico', color: 'var(--red-600)' },
    { nivel: 'Alto', label: 'Alto', color: 'var(--orange-600)' },
    { nivel: 'Medio', label: 'Medio', color: 'var(--amber-600)' },
    { nivel: 'Bajo', label: 'Bajo', color: 'var(--blue-600)' },
  ];

  const canDecide =
    usuario?.rol === 'Administrador' || usuario?.rol === 'Comandante de Crisis';

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Panel Situacional COE Bolivia</h1>
          <p className="page-subtitle">
            Monitoreo en tiempo real de ciberataques contra infraestructura crítica nacional.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <Link to="/incidentes" className="btn btn-primary">
            Ver todos los incidentes
          </Link>
          {canDecide && (
            <Link to="/decisiones" className="btn btn-warning">
              Ir al Panel de Decisión
            </Link>
          )}
        </div>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card">
          <div>
            <div className="kpi-label">Incidentes Activos</div>
            <div className="kpi-value">{data.kpis.incidentesActivos}</div>
            <small style={{ color: 'var(--slate-500)' }}>
              de {data.kpis.totalIncidentes} registrados
            </small>
          </div>
          <div className="kpi-icon">
            <AlertTriangle size={22} />
          </div>
        </div>

        <div className="kpi-card kpi-red">
          <div>
            <div className="kpi-label">Riesgo Crítico Activo</div>
            <div className="kpi-value" style={{ color: 'var(--red-700)' }}>
              {data.kpis.incidentesCriticos}
            </div>
            <small style={{ color: 'var(--red-600)' }}>Respuesta inmediata P1</small>
          </div>
          <div className="kpi-icon">
            <AlertOctagon size={22} />
          </div>
        </div>

        <div className="kpi-card kpi-orange">
          <div>
            <div className="kpi-label">Activos Afectados</div>
            <div className="kpi-value" style={{ color: 'var(--orange-700)' }}>
              {data.kpis.activosComprometidos}
            </div>
            <small style={{ color: 'var(--slate-500)' }}>
              de {data.kpis.totalActivos} infraestructuras
            </small>
          </div>
          <div className="kpi-icon">
            <ServerCrash size={22} />
          </div>
        </div>

        <div className="kpi-card">
          <div>
            <div className="kpi-label">Decisiones Registradas</div>
            <div className="kpi-value">{data.kpis.totalDecisiones}</div>
            <small style={{ color: 'var(--slate-500)' }}>Trazabilidad completa en bitácora</small>
          </div>
          <div className="kpi-icon">
            <CheckSquare size={22} />
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
        <section className="card">
          <h2 className="card-title">
            <AlertOctagon size={18} color="var(--red-600)" />
            Incidentes por Nivel de Riesgo
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {riskRows.map((r) => {
              const count = data.porNivelRiesgo[r.nivel] || 0;
              const pct = Math.round((count / totalInc) * 100);
              return (
                <div key={r.nivel}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      marginBottom: '0.3rem',
                    }}
                  >
                    <span>{r.label}</span>
                    <span>
                      {count} ({pct}%)
                    </span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{ width: `${pct}%`, backgroundColor: r.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="card">
          <h2 className="card-title">
            <ShieldCheck size={18} color="var(--blue-600)" />
            Incidentes por Sector Afectado
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            {data.porSector.map((item) => {
              const pct = Math.round((item.total / maxSector) * 100);
              return (
                <div key={item.sector}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.86rem',
                      fontWeight: 600,
                      marginBottom: '0.3rem',
                    }}
                  >
                    <span>{SECTOR_LABELS[item.sector]}</span>
                    <span>
                      {item.total} total ·{' '}
                      <span style={{ color: item.activos > 0 ? 'var(--orange-700)' : 'var(--slate-500)' }}>
                        {item.activos} activos
                      </span>
                    </span>
                  </div>
                  <div className="bar-track">
                    <div
                      className="bar-fill"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: item.activos > 0 ? 'var(--blue-600)' : 'var(--slate-300)',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <section className="card">
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '1rem',
            flexWrap: 'wrap',
            gap: '0.5rem',
          }}
        >
          <h2 className="card-title" style={{ margin: 0 }}>
            <AlertTriangle size={18} color="var(--orange-600)" />
            Prioridades Activas del COE
          </h2>
          <Link to="/matriz-riesgo" className="btn btn-outline btn-sm">
            Ver Matriz 5×5 <ArrowRight size={14} />
          </Link>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Código</th>
                <th>Incidente</th>
                <th>Tipo</th>
                <th>Activo / Sector</th>
                <th>Riesgo</th>
                <th>Estado</th>
                <th>Acción</th>
              </tr>
            </thead>
            <tbody>
              {data.alertasRecientes.map((inc) => (
                <tr key={inc.id}>
                  <td>
                    <strong>{inc.codigo}</strong>
                  </td>
                  <td>{inc.titulo}</td>
                  <td>
                    <span className="badge badge-info">{TIPO_ATAQUE_LABELS[inc.tipo_ataque]}</span>
                  </td>
                  <td>
                    <div>{inc.activo_nombre}</div>
                    <small style={{ color: 'var(--slate-500)' }}>
                      {inc.activo_sector ? SECTOR_LABELS[inc.activo_sector] : ''}
                    </small>
                  </td>
                  <td>
                    <RiskBadge nivel={inc.nivel_riesgo} puntaje={inc.puntaje_riesgo} />
                  </td>
                  <td>
                    <span className="badge badge-neutral">
                      {ESTADO_INCIDENTE_LABELS[inc.estado]}
                    </span>
                  </td>
                  <td>
                    {canDecide ? (
                      <Link to={`/decisiones?incidente=${inc.id}`} className="btn btn-primary btn-sm">
                        Decidir
                      </Link>
                    ) : (
                      <Link to="/incidentes" className="btn btn-outline btn-sm">
                        Ver detalle
                      </Link>
                    )}
                  </td>
                </tr>
              ))}
              {data.alertasRecientes.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ textAlign: 'center', color: 'var(--slate-500)' }}>
                    No hay incidentes activos pendientes de atención.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
