import React, { useCallback, useEffect, useState } from 'react';
import { Edit3, Loader2, Plus, Server, Trash2, X } from 'lucide-react';
import { apiFetch } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ActivoCritico,
  ESTADO_ACTIVO_LABELS,
  EstadoActivo,
  SECTOR_LABELS,
  Sector,
} from '../types';

export function AssetsPage() {
  const { usuario } = useAuth();
  const { showError, showSuccess } = useToast();

  const [activos, setActivos] = useState<ActivoCritico[]>([]);
  const [loading, setLoading] = useState(true);
  const [filtroSector, setFiltroSector] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ActivoCritico | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [nombre, setNombre] = useState('');
  const [sector, setSector] = useState<Sector>('energia');
  const [criticidad, setCriticidad] = useState(5);
  const [ubicacion, setUbicacion] = useState('');
  const [responsable, setResponsable] = useState('');
  const [estado, setEstado] = useState<EstadoActivo>('operativo');
  const [descripcion, setDescripcion] = useState('');

  const canEdit =
    usuario?.rol === 'Administrador' || usuario?.rol === 'Analista de Ciberseguridad';
  const canDelete = usuario?.rol === 'Administrador';

  const loadAssets = useCallback(async () => {
    setLoading(true);
    try {
      const qs = filtroSector ? `?sector=${filtroSector}` : '';
      const res = await apiFetch<{ activos: ActivoCritico[] }>(`/activos-criticos${qs}`);
      setActivos(res.activos);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Error al cargar activos críticos.');
    } finally {
      setLoading(false);
    }
  }, [filtroSector, showError]);

  useEffect(() => {
    loadAssets();
  }, [loadAssets]);

  const openCreate = () => {
    setEditing(null);
    setNombre('');
    setSector('energia');
    setCriticidad(5);
    setUbicacion('');
    setResponsable('');
    setEstado('operativo');
    setDescripcion('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (a: ActivoCritico) => {
    setEditing(a);
    setNombre(a.nombre);
    setSector(a.sector);
    setCriticidad(a.criticidad);
    setUbicacion(a.ubicacion);
    setResponsable(a.responsable);
    setEstado(a.estado);
    setDescripcion(a.descripcion || '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!nombre.trim() || !ubicacion.trim() || !responsable.trim()) {
      setFormError('Nombre, ubicación y responsable son campos obligatorios.');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        nombre,
        sector,
        criticidad: Number(criticidad),
        ubicacion,
        responsable,
        estado,
        descripcion,
      };
      if (editing) {
        await apiFetch(`/activos-criticos/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showSuccess('Activo crítico actualizado.');
      } else {
        await apiFetch('/activos-criticos', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showSuccess('Activo crítico registrado.');
      }
      setModalOpen(false);
      await loadAssets();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Error al guardar activo.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (a: ActivoCritico) => {
    if (!window.confirm(`¿Eliminar el activo '${a.nombre}'?`)) return;
    try {
      await apiFetch(`/activos-criticos/${a.id}`, { method: 'DELETE' });
      showSuccess('Activo eliminado correctamente.');
      await loadAssets();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'No se pudo eliminar el activo.');
    }
  };

  const estadoBadgeClass = (est: EstadoActivo) => {
    if (est === 'comprometido' || est === 'fuera_de_servicio') return 'badge-critico';
    if (est === 'degradado') return 'badge-alto';
    return 'badge-bajo';
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Infraestructura y Activos Críticos</h1>
          <p className="page-subtitle">
            Inventario nacional de sistemas esenciales en energía, banca, telecomunicaciones, hidrocarburos y salud.
          </p>
        </div>
        {canEdit && (
          <button type="button" className="btn btn-primary" onClick={openCreate}>
            <Plus size={18} />
            <span>Nuevo activo crítico</span>
          </button>
        )}
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <Server size={17} color="var(--blue-700)" /> Filtrar por sector:
          </strong>
          <select
            className="form-control"
            style={{ maxWidth: 260 }}
            value={filtroSector}
            onChange={(e) => setFiltroSector(e.target.value)}
          >
            <option value="">Todos los sectores</option>
            {Object.entries(SECTOR_LABELS).map(([k, label]) => (
              <option key={k} value={k}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-box">
            <Loader2 size={22} className="spin" />
            <span>Cargando activos críticos...</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nombre del Activo</th>
                  <th>Sector</th>
                  <th>Criticidad</th>
                  <th>Ubicación</th>
                  <th>Responsable</th>
                  <th>Estado</th>
                  {(canEdit || canDelete) && <th>Acciones</th>}
                </tr>
              </thead>
              <tbody>
                {activos.map((a) => (
                  <tr key={a.id}>
                    <td>
                      <strong>{a.nombre}</strong>
                      {a.descripcion && (
                        <div>
                          <small style={{ color: 'var(--slate-600)' }}>{a.descripcion}</small>
                        </div>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-info">{SECTOR_LABELS[a.sector]}</span>
                    </td>
                    <td>
                      <strong>{a.criticidad} / 5</strong>
                    </td>
                    <td>{a.ubicacion}</td>
                    <td>{a.responsable}</td>
                    <td>
                      <span className={`badge ${estadoBadgeClass(a.estado)}`}>
                        {ESTADO_ACTIVO_LABELS[a.estado]}
                      </span>
                    </td>
                    {(canEdit || canDelete) && (
                      <td>
                        <div style={{ display: 'flex', gap: '0.4rem' }}>
                          {canEdit && (
                            <button
                              type="button"
                              className="btn btn-outline btn-sm"
                              onClick={() => openEdit(a)}
                              aria-label={`Editar ${a.nombre}`}
                            >
                              <Edit3 size={14} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(a)}
                              aria-label={`Eliminar ${a.nombre}`}
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalOpen && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '1rem',
              }}
            >
              <h2 style={{ margin: 0, color: 'var(--blue-950)' }}>
                {editing ? 'Editar Activo Crítico' : 'Registrar Activo Crítico'}
              </h2>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setModalOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            {formError && <div className="alert alert-error">{formError}</div>}

            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group full">
                  <label className="form-label">Nombre del activo</label>
                  <input
                    type="text"
                    className="form-control"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Sector estratégico</label>
                  <select
                    className="form-control"
                    value={sector}
                    onChange={(e) => setSector(e.target.value as Sector)}
                  >
                    {Object.entries(SECTOR_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Estado operativo</label>
                  <select
                    className="form-control"
                    value={estado}
                    onChange={(e) => setEstado(e.target.value as EstadoActivo)}
                  >
                    {Object.entries(ESTADO_ACTIVO_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Criticidad (1–5): {criticidad}</label>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={criticidad}
                    onChange={(e) => setCriticidad(Number(e.target.value))}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Ubicación</label>
                  <input
                    type="text"
                    className="form-control"
                    value={ubicacion}
                    onChange={(e) => setUbicacion(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group full">
                  <label className="form-label">Entidad / Responsable</label>
                  <input
                    type="text"
                    className="form-control"
                    value={responsable}
                    onChange={(e) => setResponsable(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group full">
                  <label className="form-label">Descripción</label>
                  <textarea
                    rows={3}
                    className="form-control"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '0.6rem',
                  marginTop: '1.25rem',
                }}
              >
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setModalOpen(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? 'Guardando...' : 'Guardar activo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
