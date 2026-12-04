import { createApp } from './app';
import { verifyDatabaseConnection } from './config/database';
import { env } from './config/env';

async function bootstrap() {
  try {
    await verifyDatabaseConnection();
    console.log('[SATD] Conexión a MySQL verificada correctamente.');
  } catch (err) {
    console.error('[SATD] No se pudo conectar a MySQL al iniciar:', err);
    process.exit(1);
  }

  const app = createApp();
  app.listen(env.port, env.host, () => {
    console.log(`[SATD] API escuchando en http://${env.host}:${env.port}`);
  });
}

bootstrap();
