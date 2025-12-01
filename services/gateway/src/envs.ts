import 'dotenv/config';
import * as env from 'env-var';

// Validación de variables de entorno
export const envs = {
  nodeEnv: env.get('NODE_ENV').required().asString(),
  gatewayPort: env.get('GATEWAY_PORT').required().asPortNumber(),
  authServiceUrl: env.get('AUTH_SERVICE_URL').required().asUrlString(),
  catalogServiceUrl: env.get('CATALOG_SERVICE_URL').required().asUrlString(),
  ordersServiceUrl: env.get('ORDERS_SERVICE_URL').required().asUrlString(),
  jwtSecret: env.get('JWT_SECRET').required().asString(),
  sentryDsn: env.get('SENTRY_DSN').required().asUrlString(),
};
