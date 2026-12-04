import dotenv from 'dotenv';

dotenv.config();

export const env = {
  host: process.env.HOST || '0.0.0.0',
  port: Number(process.env.PORT || 3001),
  nodeEnv: process.env.NODE_ENV || 'development',
  db: {
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'satd_app',
    password: process.env.DB_PASSWORD || 'SatdBolivia2026!',
    database: process.env.DB_NAME || 'satd_db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'coe_bolivia_satd_jwt_clave_secreta_2026_vm_ubuntu',
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  },
  corsOrigin: process.env.CORS_ORIGIN || '*',
};
