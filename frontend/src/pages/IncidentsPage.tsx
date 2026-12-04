import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit3, Filter, Loader2, Plus, Search, Trash2, X } from 'lucide-react';
import { apiFetch } from '../api/client';
import { RiskBadge } from '../components/RiskBadge';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  ActivoCritico,
  ESTADO_INCIDENTE_LABELS,
  EstadoIncidente,
  Incidente,
  NivelRiesgo,
  SECTOR_LABELS,
  TIPO_ATAQUE_LABELS,
  TipoAtaque,
} from '../types';

function previewNivel(p: number, i: number): { puntaje: number; nivel: NivelRiesgo } {
  const puntaje = p * i;
  if (puntaje <= 4) return { puntaje, nivel: 'Bajo' };
  if (puntaje <= 9) return { puntaje, nivel: 'Medio' };
  if (puntaje <= 16) return { puntaje, nivel: 'Alto' };
  return { puntaje, nivel: 'Critico' };
}

export function IncidentsPage() {
  const { usuario } = useAuth();
  const { showError, showSuccess } = useToast();

  const [incidentes, setIncidentes] = useState<Incidente[]>([]);
  const [activos, setActivos] = useState<ActivoCritico[]>([]);
  const [loading, setLoading] = useState(true);

  const [filtroTipo, setFiltroTipo] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [filtroNivel, setFiltroNivel] = useState('');
  const [busqueda, setBusqueda] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Incidente | null>(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tipoAtaque, setTipoAtaque] = useState<TipoAtaque>('ransomware');
  const [activoId, setActivoId] = useState<number>(1);
  const [probabilidad, setProbabilidad] = useState<number>(3);
  const [impacto, setImpacto] = useState<number>(4);
  const [estado, setEstado] = useState<EstadoIncidente>('abierto');

  const canCreateOrEdit =
    usuario?.rol === 'Administrador' || usuario?.rol === 'Analista de Ciberseguridad';
  const canDelete = usuario?.rol === 'Administrador';
  const canDecide =
    usuario?.rol === 'Administrador' || usuario?.rol === 'Comandante de Crisis';

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (filtroTipo) params.set('tipo_ataque', filtroTipo);
      if (filtroEstado) params.set('estado', filtroEstado);
      if (filtroNivel) params.set('nivel_riesgo', filtroNivel);
      if (busqueda.trim()) params.set('search', busqueda.trim());

      const [incRes, actRes] = await Promise.all([
        apiFetch<{ incidentes: Incidente[] }>(`/incidentes?${params.toString()}`),
        apiFetch<{ activos: ActivoCritico[] }>('/activos-criticos'),
      ]);
      setIncidentes(incRes.incidentes);
      setActivos(actRes.activos);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Error al cargar incidentes.');
    } finally {
      setLoading(false);
    }
  }, [filtroTipo, filtroEstado, filtroNivel, busqueda, showError]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const riesgoPreview = useMemo(
    () => previewNivel(probabilidad, impacto),
    [probabilidad, impacto]
  );

  const openCreateModal = () => {
    setEditing(null);
    setTitulo('');
    setDescripcion('');
    setTipoAtaque('ransomware');
    setActivoId(activos[0]?.id ?? 1);
    setProbabilidad(4);
    setImpacto(4);
    setEstado('abierto');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (inc: Incidente) => {
    setEditing(inc);
    setTitulo(inc.titulo);
    setDescripcion(inc.descripcion);
    setTipoAtaque(inc.tipo_ataque);
    setActivoId(inc.activo_id);
    setProbabilidad(inc.probabilidad);
    setImpacto(inc.impacto);
    setEstado(inc.estado);
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (titulo.trim().length < 5) {
      setFormError('El título debe tener al menos 5 caracteres.');
      return;
    }
    if (descripcion.trim().length < 10) {
      setFormError('La descripción debe detallar el incidente (mínimo 10 caracteres).');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        titulo,
        descripcion,
        tipo_ataque: tipoAtaque,
        activo_id: Number(activoId),
        probabilidad: Number(probabilidad),
        impacto: Number(impacto),
        estado,
      };

      if (editing) {
        await apiFetch(`/incidentes/${editing.id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showSuccess('Incidente actualizado y riesgo recalculado.');
      } else {
        await apiFetch('/incidentes', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showSuccess('Incidente registrado correctamente en el COE.');
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No se pudo guardar el incidente.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (inc: Incidente) => {
    if (!window.confirm(`¿Eliminar el incidente ${inc.codigo}? Esta acción se registrará en bitácora.`)) {
      return;
    }
    try {
      await apiFetch(`/incidentes/${inc.id}`, { method: 'DELETE' });
      showSuccess(`Incidente ${inc.codigo} eliminado.`);
      await loadData();
    } catch (err) {
      showError(err instanceof Error ? err.message : 'No se pudo eliminar el incidente.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Gestión de Incidentes Cibernéticos</h1>
          <p className="page-subtitle">
            Registro, evaluación de riesgo (Probabilidad × Impacto) y seguimiento operativo.
          </p>
        </div>
        {canCreateOrEdit && (
          <button type="button" className="btn btn-primary" onClick={openCreateModal}>
            <Plus size={18} />
            <span>Registrar incidente</span>
          </button>
        )}
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.85rem',
            alignItems: 'end',
          }}
        >
          <div className="form-group">
            <label className="form-label">Buscar</label>
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                style={{
                  position: 'absolute',
                  left: 10,
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--slate-500)',
                }}
              />
              <input
                type="text"
                className="form-control"
                style={{ paddingLeft: '2rem' }}
                placeholder="Código, título o activo..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Tipo de ataque</label>
            <select
              className="form-control"
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
            >
              <option value="">Todos los tipos</option>
              {Object.entries(TIPO_ATAQUE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Nivel de riesgo</label>
            <select
              className="form-control"
              value={filtroNivel}
              onChange={(e) => setFiltroNivel(e.target.value)}
            >
              <option value="">Todos los niveles</option>
              <option value="Critico">Crítico</option>
              <option value="Alto">Alto</option>
              <option value="Medio">Medio</option>
              <option value="Bajo">Bajo</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Estado</label>
            <select
              className="form-control"
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
            >
              <option value="">Todos los estados</option>
              {Object.entries(ESTADO_INCIDENTE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <button
              type="button"
              className="btn btn-outline"
              style={{ width: '100%' }}
              onClick={() => {
                setFiltroTipo('');
                setFiltroEstado('');
                setFiltroNivel('');
                setBusqueda('');
              }}
            >
              <Filter size={15} />
              <span>Limpiar filtros</span>
            </button>
          </div>
        </div>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-box">
            <Loader2 size={22} className="spin" />
            <span>Cargando incidentes...</span>
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Título y Descripción</th>
                  <th>Tipo</th>
                  <th>Activo Crítico</th>
                  <th>P × I</th>
                  <th>Riesgo</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {incidentes.map((inc) => (
                  <tr key={inc.id}>
                    <td>
                      <strong>{inc.codigo}</strong>
                    </td>
                    <td style={{ maxWidth: 320 }}>
                      <div style={{ fontWeight: 600 }}>{inc.titulo}</div>
                      <small style={{ color: 'var(--slate-600)' }}>{inc.descripcion}</small>
                    </td>
                    <td>
                      <span className="badge badge-info">{TIPO_ATAQUE_LABELS[inc.tipo_ataque]}</span>
                    </td>
                    <td>
                      <div>{inc.activo_nombre}</div>
                      <small style={{ color: 'var(--slate-500)' }}>
                        {inc.activo_sector ? SECTOR_LABELS[inc.activo_sector] : ''}
                      </small>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {inc.probabilidad} × {inc.impacto}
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
                      <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                        {canDecide && (
                          <Link
                            to={`/decisiones?incidente=${inc.id}`}
                            className="btn btn-primary btn-sm"
                          >
                            Decidir
                          </Link>
                        )}
                        {canCreateOrEdit && (
                          <button
                            type="button"
                            className="btn btn-outline btn-sm"
                            onClick={() => openEditModal(inc)}
                            aria-label={`Editar ${inc.codigo}`}
                          >
                            <Edit3 size={14} />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => handleDelete(inc)}
                            aria-label={`Eliminar ${inc.codigo}`}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {incidentes.length === 0 && (
                  <tr>
                    <td colSpan={8} style={{ textAlign: 'center', color: 'var(--slate-500)' }}>
                      No se encontraron incidentes con los filtros seleccionados.
                    </td>
                  </tr>
                )}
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
                {editing ? `Editar Incidente ${editing.codigo}` : 'Registrar Nuevo Incidente'}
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
                  <label className="form-label">Título del incidente</label>
                  <input
                    type="text"
                    className="form-control"
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Ej. Ransomware en subestación eléctrica regional"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Tipo de ataque</label>
                  <select
                    className="form-control"
                    value={tipoAtaque}
                    onChange={(e) => setTipoAtaque(e.target.value as TipoAtaque)}
                  >
                    {Object.entries(TIPO_ATAQUE_LABELS).map(([k, label]) => (
                      <option key={k} value={k}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Activo crítico afectado</label>
                  <select
                    className="form-control"
                    value={activoId}
                    onChange={(e) => setActivoId(Number(e.target.value))}
                  >
                    {activos.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.nombre} ({SECTOR_LABELS[a.sector]})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Probabilidad (1 a 5): {probabilidad}</label>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={probabilidad}
                    onChange={(e) => setProbabilidad(Number(e.target.value))}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Impacto (1 a 5): {impacto}</label>
                  <input
                    type="range"
                    min={1}
                    max={5}
                    value={impacto}
                    onChange={(e) => setImpacto(Number(e.target.value))}
                  />
                </div>

                <div className="form-group full">
                  <div className="alert alert-info" style={{ marginBottom: 0, alignItems: 'center' }}>
                    <span>
                      <strong>Cálculo automático de riesgo:</strong> {probabilidad} × {impacto} ={' '}
                      <strong>{riesgoPreview.puntaje}</strong> →
                    </span>
                    <RiskBadge nivel={riesgoPreview.nivel} />
                  </div>
                </div>

                {editing && (
                  <div className="form-group full">
                    <label className="form-label">Estado operativo</label>
                    <select
                      className="form-control"
                      value={estado}
                      onChange={(e) => setEstado(e.target.value as EstadoIncidente)}
                    >
                      {Object.entries(ESTADO_INCIDENTE_LABELS).map(([k, label]) => (
                        <option key={k} value={k}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="form-group full">
                  <label className="form-label">Descripción técnica y alcance</label>
                  <textarea
                    rows={4}
                    className="form-control"
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Describe vectores de ataque, síntomas, sistemas afectados..."
                    required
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
                  {saving ? 'Guardando...' : editing ? 'Guardar cambios' : 'Registrar incidente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
