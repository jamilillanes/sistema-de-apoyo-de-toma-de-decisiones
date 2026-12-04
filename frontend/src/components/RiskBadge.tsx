import { NivelRiesgo } from '../types';

export function RiskBadge({ nivel, puntaje }: { nivel: NivelRiesgo; puntaje?: number }) {
  const classMap: Record<NivelRiesgo, string> = {
    Critico: 'badge-critico',
    Alto: 'badge-alto',
    Medio: 'badge-medio',
    Bajo: 'badge-bajo',
  };

  const labelMap: Record<NivelRiesgo, string> = {
    Critico: 'Crítico',
    Alto: 'Alto',
    Medio: 'Medio',
    Bajo: 'Bajo',
  };

  return (
    <span className={`badge ${classMap[nivel]}`}>
      {labelMap[nivel]}
      {puntaje !== undefined ? ` (${puntaje})` : ''}
    </span>
  );
}
