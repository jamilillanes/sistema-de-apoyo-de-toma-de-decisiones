import { NivelRiesgo } from '../models/types';

export interface ResultadoRiesgo {
  probabilidad: number;
  impacto: number;
  puntaje_riesgo: number;
  nivel_riesgo: NivelRiesgo;
}

export function validarEscala(valor: unknown, campo: string): number {
  const num = Number(valor);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    throw Object.assign(
      new Error(`El campo '${campo}' debe ser un número entero entre 1 y 5.`),
      { statusCode: 400 }
    );
  }
  return num;
}

export function clasificarNivelRiesgo(puntaje: number): NivelRiesgo {
  if (puntaje <= 4) return 'Bajo';
  if (puntaje <= 9) return 'Medio';
  if (puntaje <= 16) return 'Alto';
  return 'Critico';
}

export function calcularRiesgo(probabilidadInput: unknown, impactoInput: unknown): ResultadoRiesgo {
  const probabilidad = validarEscala(probabilidadInput, 'probabilidad');
  const impacto = validarEscala(impactoInput, 'impacto');
  const puntaje_riesgo = probabilidad * impacto;
  const nivel_riesgo = clasificarNivelRiesgo(puntaje_riesgo);

  return {
    probabilidad,
    impacto,
    puntaje_riesgo,
    nivel_riesgo,
  };
}
