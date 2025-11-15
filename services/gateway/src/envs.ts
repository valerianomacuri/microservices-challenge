import 'dotenv/config';
import * as env from 'env-var';

// Validación de variables de entorno
export const envs = {
  gatewayPort: env.get('GATEWAY_PORT').required().asPortNumber(),
  jwtSecret: env.get('JWT_SECRET').required().asString(),
};
