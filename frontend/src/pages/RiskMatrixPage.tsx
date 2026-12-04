import { Fragment, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Grid3X3, Info, Loader2 } from 'lucide-react';
import { apiFetch } from '../api/client';
import { RiskBadge } from '../components/RiskBadge';
import { useAuth } from '../context/AuthContext';
import {
  ESTADO_INCIDENTE_LABELS,
  Incidente,
  SECTOR_LABELS,
  TIPO_ATAQUE_LABELS,
} from '../types';

function cellRiskClass(puntaje: number): string {
  if (puntaje >= 17) return 'risk-critico';
  if (puntaje >= 10) return 'risk-alto';
  if (puntaje >= 5) return 'risk-medio';
  return 'risk-bajo';
}

export function RiskMatrixPage() {
  const { usuario } = useAuth();
  const [incidentes, setIncidentes] = useState<Incidente[]>([]);
  const [selected, setSelected] = useState<Incidente | null>(null);
  const [onlyActive, setOnlyActive] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch<{ incidentes: Incidente[] }>('/incidentes');
        setIncidentes(res.incidentes);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar la matriz de riesgo.');
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = onlyActive
    ? incidentes.filter((i) => i.estado === 'abierto' || i.estado === 'en_analisis')
    : incidentes;

  const canDecide =
    usuario?.rol === 'Administrador' || usuario?.rol === 'Comandante de Crisis';

  if (loading) {
    return (
      <div className="loading-box">
        <Loader2 size={24} className="spin" />
        <span>Construyendo matriz de riesgo 5×5...</span>
      </div>
    );
  }

  if (error) {
    return <div className="alert alert-error">{error}</div>;
  }

  const probs = [5, 4, 3, 2, 1];
  const impacts = [1, 2, 3, 4, 5];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Matriz de Riesgo (Probabilidad × Impacto)</h1>
          <p className="page-subtitle">
            Ubicación visual de incidentes en escala 1–5 para priorización inmediata del COE.
          </p>
        </div>
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', fontWeight: 600 }}>
          <input
            type="checkbox"
            checked={onlyActive}
            onChange={(e) => setOnlyActive(e.target.checked)}
          />
          Mostrar solo incidentes activos
        </label>
      </div>

      <div className="card" style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '1rem',
            alignItems: 'center',
          }}
        >
          <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <Grid3X3 size={18} color="var(--blue-700)" /> Leyenda:
          </strong>
          <RiskBadge nivel="Critico" /> <span>17–25</span>
          <RiskBadge nivel="Alto" /> <span>10–16</span>
          <RiskBadge nivel="Medio" /> <span>5–9</span>
          <RiskBadge nivel="Bajo" /> <span>1–4</span>
        </div>

        <div className="table-wrap">
          <div className="matrix-grid">
            <div className="matrix-header">Prob \ Imp</div>
            {impacts.map((imp) => (
              <div key={imp} className="matrix-header">
                Impacto {imp}
              </div>
            ))}

            {probs.map((prob) => (
              <Fragment key={prob}>
                <div className="matrix-header">Prob. {prob}</div>
                {impacts.map((imp) => {
                  const puntaje = prob * imp;
                  const cellItems = filtered.filter(
                    (i) => i.probabilidad === prob && i.impacto === imp
                  );
                  return (
                    <div key={`${prob}-${imp}`} className={`matrix-cell ${cellRiskClass(puntaje)}`}>
                      <div className="matrix-score">Score {puntaje}</div>
                      {cellItems.map((inc) => (
                        <button
                          key={inc.id}
                          type="button"
                          className="matrix-chip"
                          title={`${inc.codigo}: ${inc.titulo}`}
                          onClick={() => setSelected(inc)}
                        >
                          {inc.codigo} · {TIPO_ATAQUE_LABELS[inc.tipo_ataque]}
                        </button>
                      ))}
                    </div>
                  );
                })}
              </Fragment>
            ))}
          </div>
        </div>
      </div>

      {selected ? (
        <div className="card" style={{ borderLeft: '5px solid var(--blue-600)' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-start',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
                <h2 style={{ margin: 0, color: 'var(--blue-950)' }}>
                  {selected.codigo} — {selected.titulo}
                </h2>
                <RiskBadge nivel={selected.nivel_riesgo} puntaje={selected.puntaje_riesgo} />
                <span className="badge badge-neutral">
                  {ESTADO_INCIDENTE_LABELS[selected.estado]}
                </span>
              </div>
              <p style={{ color: 'var(--slate-700)', marginTop: '0.6rem' }}>{selected.descripcion}</p>
              <div style={{ fontSize: '0.86rem', color: 'var(--slate-600)' }}>
                <strong>Activo:</strong> {selected.activo_nombre} (
                {selected.activo_sector ? SECTOR_LABELS[selected.activo_sector] : ''}) ·{' '}
                <strong>Tipo:</strong> {TIPO_ATAQUE_LABELS[selected.tipo_ataque]}
              </div>
            </div>
            {canDecide && (
              <Link to={`/decisiones?incidente=${selected.id}`} className="btn btn-primary">
                Abrir en Panel de Decisión
              </Link>
            )}
          </div>
        </div>
      ) : (
        <div className="alert alert-info">
          <Info size={18} />
          <span>Haz clic en cualquier incidente dentro de la matriz para inspeccionar su detalle.</span>
        </div>
      )}
    </div>
  );
}
