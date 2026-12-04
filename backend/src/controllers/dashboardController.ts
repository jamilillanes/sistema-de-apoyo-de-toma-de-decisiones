import { NextFunction, Request, Response } from 'express';
import { listarActivos } from '../services/assetService';
import { listarDecisiones } from '../services/decisionService';
import { listarIncidentes } from '../services/incidentService';

export async function getDashboardSummary(
  _req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const [incidentes, activos, decisiones] = await Promise.all([
      listarIncidentes(),
      listarActivos(),
      listarDecisiones(),
    ]);

    const activosIncidentes = incidentes.filter(
      (i) => i.estado === 'abierto' || i.estado === 'en_analisis'
    );
    const criticos = activosIncidentes.filter((i) => i.nivel_riesgo === 'Critico');
    const altos = activosIncidentes.filter((i) => i.nivel_riesgo === 'Alto');
    const activosAfectados = activos.filter((a) => a.estado !== 'operativo');

    const porNivelRiesgo = {
      Critico: incidentes.filter((i) => i.nivel_riesgo === 'Critico').length,
      Alto: incidentes.filter((i) => i.nivel_riesgo === 'Alto').length,
      Medio: incidentes.filter((i) => i.nivel_riesgo === 'Medio').length,
      Bajo: incidentes.filter((i) => i.nivel_riesgo === 'Bajo').length,
    };

    const sectores = ['energia', 'banca', 'telecomunicaciones', 'hidrocarburos', 'salud', 'estado'];
    const porSector = sectores.map((sector) => ({
      sector,
      total: incidentes.filter((i) => i.activo_sector === sector).length,
      activos: activosIncidentes.filter((i) => i.activo_sector === sector).length,
    }));

    const tipos = ['ransomware', 'ddos', 'phishing', 'intrusion_scada', 'desinformacion'];
    const porTipoAtaque = tipos.map((tipo) => ({
      tipo_ataque: tipo,
      total: incidentes.filter((i) => i.tipo_ataque === tipo).length,
    }));

    res.json({
      kpis: {
        totalIncidentes: incidentes.length,
        incidentesActivos: activosIncidentes.length,
        incidentesCriticos: criticos.length,
        incidentesAltos: altos.length,
        activosComprometidos: activosAfectados.length,
        totalActivos: activos.length,
        totalDecisiones: decisiones.length,
      },
      porNivelRiesgo,
      porSector,
      porTipoAtaque,
      alertasRecientes: activosIncidentes.slice(0, 5),
    });
  } catch (err) {
    next(err);
  }
}
