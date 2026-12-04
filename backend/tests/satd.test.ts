import assert from 'node:assert/strict';
import test from 'node:test';
import { Request, Response } from 'express';
import { authenticateJWT } from '../src/middlewares/authMiddleware';
import { authorizeRoles } from '../src/middlewares/roleMiddleware';
import { generarRecomendacion } from '../src/services/recommendationService';
import { calcularRiesgo, clasificarNivelRiesgo } from '../src/services/riskService';

test('calcularRiesgo calcula correctamente puntaje y clasificación en escala 1-5', () => {
  assert.deepEqual(calcularRiesgo(1, 1), {
    probabilidad: 1,
    impacto: 1,
    puntaje_riesgo: 1,
    nivel_riesgo: 'Bajo',
  });
  assert.equal(clasificarNivelRiesgo(4), 'Bajo');
  assert.equal(clasificarNivelRiesgo(5), 'Medio');
  assert.equal(clasificarNivelRiesgo(9), 'Medio');
  assert.equal(clasificarNivelRiesgo(10), 'Alto');
  assert.equal(clasificarNivelRiesgo(16), 'Alto');
  assert.equal(clasificarNivelRiesgo(17), 'Critico');
  assert.deepEqual(calcularRiesgo(5, 5), {
    probabilidad: 5,
    impacto: 5,
    puntaje_riesgo: 25,
    nivel_riesgo: 'Critico',
  });
});

test('calcularRiesgo rechaza valores fuera del rango 1-5', () => {
  assert.throws(() => calcularRiesgo(0, 3));
  assert.throws(() => calcularRiesgo(6, 2));
  assert.throws(() => calcularRiesgo(2.5, 4));
});

test('generarRecomendacion produce acciones coherentes por ataque y nivel de riesgo', () => {
  const recScada = generarRecomendacion('intrusion_scada', 'Critico', 'hidrocarburos');
  assert.match(recScada.accionPrincipal, /SCADA/i);
  assert.match(recScada.prioridad, /P1/);
  assert.ok(recScada.accionesSugeridas.length >= 6);

  const recDesinfo = generarRecomendacion('desinformacion', 'Alto', 'estado');
  assert.match(recDesinfo.accionPrincipal, /Comunicar a la población/i);
  assert.match(recDesinfo.prioridad, /P2/);
});

function createMockRes() {
  const result = { statusCode: 200, body: null as unknown };
  const res = {
    status(code: number) {
      result.statusCode = code;
      return res;
    },
    json(payload: unknown) {
      result.body = payload;
      return res;
    },
  } as unknown as Response;
  return { res, result };
}

test('authenticateJWT responde 401 sin token o con token inválido', async () => {
  let nextCalled = false;
  const mock1 = createMockRes();
  await authenticateJWT({ headers: {} } as Request, mock1.res, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, false);
  assert.equal(mock1.result.statusCode, 401);

  const mock2 = createMockRes();
  await authenticateJWT(
    { headers: { authorization: 'Bearer token_falso_123' } } as Request,
    mock2.res,
    () => {
      nextCalled = true;
    }
  );
  assert.equal(nextCalled, false);
  assert.equal(mock2.result.statusCode, 401);
});

test('authorizeRoles responde 403 si el rol no tiene permisos', () => {
  const middleware = authorizeRoles('Administrador', 'Comandante de Crisis');
  let nextCalled = false;
  const mock = createMockRes();

  middleware(
    {
      user: {
        id: 2,
        nombre: 'Analista',
        email: 'analista@coe.gob.bo',
        rol: 'Analista de Ciberseguridad',
        rol_id: 2,
        activo: true,
      },
    } as Request,
    mock.res,
    () => {
      nextCalled = true;
    }
  );

  assert.equal(nextCalled, false);
  assert.equal(mock.result.statusCode, 403);
});
