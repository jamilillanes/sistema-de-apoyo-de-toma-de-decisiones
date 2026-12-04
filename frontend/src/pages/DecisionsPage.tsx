import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, ClipboardCheck, Loader2, ShieldAlert } from 'lucide-react';
import { apiFetch } from '../api/client';
import { RiskBadge } from '../components/RiskBadge';
import { useToast } from '../context/ToastContext';
import {
  Decision,
  ESTADO_INCIDENTE_LABELS,
  EstadoIncidente,
  Incidente,
  SECTOR_LABELS,
  TIPO_ATAQUE_LABELS,
} from '../types';

export function DecisionsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { showError, showSuccess } = useToast();

  const [incidentes, setIncidentes] = useState<Incidente[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<Incidente | null>(null);
  const [decisiones, setDecisiones] = useState<Decision[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [accionTomada, setAccionTomada] = useState('');
  const [justificacion, setJustificacion] = useState('');
  const [estadoResultante, setEstadoResultante] = useState<EstadoIncidente>('en_analisis');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const selectedId = Number(searchParams.get('incidente')) || incidentes[0]?.id || 0;

  const loadIncidentList = useCallback(async () => {
    setLoadingList(true);
    try {
      const [incRes, decRes] = await Promise.all([
        apiFetch<{ incidentes: Incidente[] }>('/incidentes'),
        apiFetch<{ decisiones: Decision[] }>('/decisiones'),
      ]);
      setIncidentes(incRes.incidentes);
      setDecisiones(decRes.decisiones);
    } catch (err) {
      showError(err instanceof Error ? err.message : 'Error al cargar datos de decisión.');
    } finally {
      setLoadingList(false);
    }
  }, [showError]);

  useEffect(() => {
    loadIncidentList();
  }, [loadIncidentList]);

  const loadIncidentDetail = useCallback(
    async (id: number) => {
      if (!id) {
        setSelectedIncident(null);
        return;
      }
      setLoadingDetail(true);
      try {
        const res = await apiFetch<{ incidente: Incidente }>(`/incidentes/${id}`);
        setSelectedIncident(res.incidente);
        if (res.incidente.recomendacion) {
          setAccionTomada(res.incidente.recomendacion.accionPrincipal);
          setEstadoResultante(res.incidente.recomendacion.estadoSugerido);
        }
      } catch (err) {
        showError(err instanceof Error ? err.message : 'No se pudo cargar la recomendación.');
      } finally {
        setLoadingDetail(false);
      }
    },
    [showError]
  );

  useEffect(() => {
    if (selectedId > 0) {
      loadIncidentDetail(selectedId);
    }
  }, [selectedId, loadIncidentDetail]);

  const handleSubmitDecision = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident) return;
    setFormError(null);

    if (accionTomada.trim().length < 5) {
      setFormError('Especifica la acción final tomada (mínimo 5 caracteres).');
      return;
    }
    if (justificacion.trim().length < 10) {
      setFormError('Ingresa una justificación clara para el registro oficial (mínimo 10 caracteres).');
      return;
    }

    setSubmitting(true);
    try {
      await apiFetch('/decisiones', {
        method: 'POST',
        body: JSON.stringify({
          incidente_id: selectedIncident.id,
          accion_tomada: accionTomada.trim(),
          justificacion: justificacion.trim(),
          estado_resultante: estadoResultante,
        }),
      });
      showSuccess(`Decisión registrada oficialmente para ${selectedIncident.codigo}.`);
      setJustificacion('');
      await Promise.all([loadIncidentList(), loadIncidentDetail(selectedIncident.id)]);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'No se pudo registrar la decisión.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingList) {
    return (
      <div className="loading-box">
        <Loader2 size={24} className="spin" />
        <span>Cargando motor de recomendaciones y decisiones...</span>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Panel de Decisión y Recomendaciones</h1>
          <p className="page-subtitle">
            Evaluación asistida del motor de recomendaciones y constancia oficial en bitácora.
          </p>
        </div>

        <div className="form-group" style={{ minWidth: 300 }}>
          <label className="form-label">Seleccionar incidente</label>
          <select
            className="form-control"
            value={selectedId}
            onChange={(e) => setSearchParams({ incidente: e.target.value })}
          >
            {incidentes.map((inc) => (
              <option key={inc.id} value={inc.id}>
                {inc.codigo} · {inc.nivel_riesgo} · {inc.titulo}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadingDetail || !selectedIncident ? (
        <div className="loading-box">
          <Loader2 size={20} className="spin" />
          <span>Calculando recomendación operativa...</span>
        </div>
      ) : (
        <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
          <section className="card" style={{ borderTop: '4px solid var(--orange-600)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <h2 className="card-title" style={{ margin: 0 }}>
                <ShieldAlert size={19} color="var(--orange-600)" />
                Motor de Recomendaciones SATD
              </h2>
              <RiskBadge
                nivel={selectedIncident.nivel_riesgo}
                puntaje={selectedIncident.puntaje_riesgo}
              />
            </div>

            <div style={{ marginTop: '0.85rem', fontSize: '0.9rem' }}>
              <div>
                <strong>{selectedIncident.codigo}:</strong> {selectedIncident.titulo}
              </div>
              <div style={{ color: 'var(--slate-600)', marginTop: '0.25rem' }}>
                {TIPO_ATAQUE_LABELS[selectedIncident.tipo_ataque]} ·{' '}
                {selectedIncident.activo_nombre} (
                {selectedIncident.activo_sector
                  ? SECTOR_LABELS[selectedIncident.activo_sector]
                  : ''}
                )
              </div>
            </div>

            {selectedIncident.recomendacion && (
              <div style={{ marginTop: '1rem' }}>
                <div className="alert alert-warning">
                  <div>
                    <div>
                      <strong>Prioridad:</strong> {selectedIncident.recomendacion.prioridad}
                    </div>
                    <div style={{ marginTop: '0.3rem' }}>
                      <strong>Acción principal:</strong>{' '}
                      {selectedIncident.recomendacion.accionPrincipal}
                    </div>
                  </div>
                </div>

                <strong style={{ fontSize: '0.86rem', color: 'var(--blue-900)' }}>
                  Protocolo de acciones recomendadas:
                </strong>
                <ul style={{ paddingLeft: '1.2rem', marginTop: '0.45rem', fontSize: '0.87rem' }}>
                  {selectedIncident.recomendacion.accionesSugeridas.map((step, i) => (
                    <li key={i} style={{ marginBottom: '0.35rem' }}>
                      {step}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>

          <section className="card" style={{ borderTop: '4px solid var(--blue-600)' }}>
            <h2 className="card-title">
              <ClipboardCheck size={19} color="var(--blue-600)" />
              Registrar Decisión Final del COE
            </h2>

            {formError && <div className="alert alert-error">{formError}</div>}

            <form onSubmit={handleSubmitDecision}>
              <div className="form-group" style={{ marginBottom: '0.9rem' }}>
                <label className="form-label">Acción tomada</label>
                <input
                  type="text"
                  className="form-control"
                  value={accionTomada}
                  onChange={(e) => setAccionTomada(e.target.value)}
                  placeholder="Ej. Aislar subred SCADA y activar respaldo en frío"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: '0.9rem' }}>
                <label className="form-label">Estado resultante del incidente</label>
                <select
                  className="form-control"
                  value={estadoResultante}
                  onChange={(e) => setEstadoResultante(e.target.value as EstadoIncidente)}
                >
                  {Object.entries(ESTADO_INCIDENTE_LABELS).map(([k, label]) => (
                    <option key={k} value={k}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ marginBottom: '1rem' }}>
                <label className="form-label">Justificación estratégica / técnica</label>
                <textarea
                  rows={4}
                  className="form-control"
                  value={justificacion}
                  onChange={(e) => setJustificacion(e.target.value)}
                  placeholder="Fundamenta la decisión adoptada y los responsables de ejecución..."
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 size={16} className="spin" />
                    <span>Registrando...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 size={16} />
                    <span>Confirmar y registrar decisión</span>
                  </>
                )}
              </button>
            </form>
          </section>
        </div>
      )}

      <section className="card">
        <h2 className="card-title">Historial de Decisiones Tomadas</h2>
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Incidente</th>
                <th>Autoridad / Usuario</th>
                <th>Acción Tomada</th>
                <th>Justificación</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {decisiones.map((dec) => (
                <tr key={dec.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {new Date(dec.creado_en).toLocaleString('es-BO')}
                  </td>
                  <td>
                    <strong>{dec.incidente_codigo}</strong>
                    <div>
                      <small style={{ color: 'var(--slate-600)' }}>{dec.incidente_titulo}</small>
                    </div>
                  </td>
                  <td>
                    <div>{dec.usuario_nombre}</div>
                    <small style={{ color: 'var(--slate-500)' }}>{dec.usuario_rol}</small>
                  </td>
                  <td style={{ fontWeight: 600 }}>{dec.accion_tomada}</td>
                  <td style={{ maxWidth: 320 }}>{dec.justificacion}</td>
                  <td>
                    <span className="badge badge-info">
                      {ESTADO_INCIDENTE_LABELS[dec.estado_resultante]}
                    </span>
                  </td>
                </tr>
              ))}
              {decisiones.length === 0 && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', color: 'var(--slate-500)' }}>
                    Aún no existen decisiones registradas.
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
