import { useCallback, useEffect, useState } from 'react';
import { History, Loader2, RefreshCw } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useToast } from '../context/ToastContext';
import { BitacoraEntry } from '../types';

export function AuditLogPage() {
  const { showError } = useToast();
  const [logs, setLogs] = useState<BitacoraEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroAccion, setFiltroAccion] = useState('');

  const loadLogs = useCallback(async () => {
    setLoading(true);
    try {
      const qs = filtroAccion.trim()
        ? `?accion=${encodeURIComponent(filtroAccion.trim())}`
        : '';
      const res = await apiFetch<{ bitacora: BitacoraEntry[] }>(`/bitacora${qs}`);
      setLogs(res.bitacora);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Error al cargar bitácora.');
    } finally {
      setLoading(false);
    }
  }, [filtroAccion, showError]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const badgeForAction = (accion: string) => {
    if (accion.includes('FALLIDO') || accion.includes('ELIMINAR')) return 'badge-critico';
    if (accion.includes('DECISION') || accion.includes('CREAR')) return 'badge-alto';
    return 'badge-info';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bitácora de Auditoría y Trazabilidad</h1>
          <p className="page-subtitle">
            Registro inalterable de accesos, operaciones sobre incidentes y decisiones adoptadas.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={loadLogs}>
          <RefreshCw size={16} />
          <span>Actualizar bitácora</span>
        </button>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '0.85rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <History size={17} color="var(--blue-700)" /> Filtrar por acción:
          </strong>
          <input
            type="text"
            className="form-control"
            style={{ maxWidth: 300 }}
            placeholder="Ej. DECISION, LOGIN, INCIDENTE..."
            value={filtroAccion}
            onChange={(e) => setFiltroAccion(e.target.value)}
          />
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-box">
            <Loader2 size={22} className="spin" />
            <span>Cargando registros de auditoría...</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Usuario</th>
                  <th>Acción</th>
                  <th>Entidad</th>
                  <th>Detalle</th>
                  <th>IP Origen</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((item) => {
                  const dateObj = new Date(item.creado_en);
                  return (
                    <tr key={item.id}>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {dateObj.toLocaleDateString('es-BO')}
                      </td>
                      <td style={{ whiteSpace: 'nowrap' }}>
                        {dateObj.toLocaleTimeString('es-BO')}
                      </td>
                      <td>
                        <div>{item.usuario_nombre || 'Sistema / Anónimo'}</div>
                        {item.usuario_rol && (
                          <small style={{ color: 'var(--slate-500)' }}>{item.usuario_rol}</small>
                        )}
                      </td>
                      <td>
                        <span className={`badge ${badgeForAction(item.accion)}`}>
                          {item.accion}
                        </span>
                      </td>
                      <td>{item.entidad}</td>
                      <td>{item.detalle}</td>
                      <td>
                        <code>{item.ip_origen || '-'}</code>
                      </td>
                    </tr>
                  );
                })}
                {logs.length === 0 && (
                  <tr>
                    <td colSpan={7} style={{ textAlign: 'center', color: 'var(--slate-500)' }}>
                      Sin registros en bitácora.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
