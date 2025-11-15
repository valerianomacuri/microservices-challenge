import 'dotenv/config';
import * as env from 'env-var';

// Validación de variables de entorno
export const envs = {
  catalogPort: env.get('CATALOG_PORT').required().asPortNumber(),
  jwtSecret: env.get('JWT_SECRET').required().asString(),
  mongoUrl: env.get('MONGO_URL').required().asUrlString(),
  redisUrl: env.get('REDIS_URL').required().asUrlString(),
};
