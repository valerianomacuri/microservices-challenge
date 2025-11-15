import 'dotenv/config';
import * as env from 'env-var';

// Validación de variables de entorno
export const envs = {
  authPort: env.get('AUTH_PORT').required().asPortNumber(),
  jwtSecret: env.get('JWT_SECRET').required().asString(),
  postgresUrl: env.get('POSTGRES_URL').required().asUrlString(),
};
