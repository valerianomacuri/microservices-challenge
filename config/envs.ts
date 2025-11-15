import 'dotenv/config';
import * as env from 'env-var';

// Validación de variables de entorno
export const envs = {
  // Puertos de servicios
  authPort: env.get('AUTH_PORT').required().asPortNumber(),

  catalogPort: env.get('CATALOG_PORT').required().asPortNumber(),

  ordersPort: env.get('ORDERS_PORT').required().asPortNumber(),

  gatewayPort: env.get('GATEWAY_PORT').required().asPortNumber(),

  // JWT Secret
  jwtSecret: env.get('JWT_SECRET').required().asString(),

  // URLs de bases de datos
  postgresUrl: env.get('POSTGRES_URL').required().asUrlString(),

  mongoUrl: env.get('MONGO_URL').required().asUrlString(),

  mysqlUrl: env.get('MYSQL_URL').required().asUrlString(),

  // URLs de servicios
  rabbitmqUrl: env.get('RABBITMQ_URL').required().asUrlString(),

  redisUrl: env.get('REDIS_URL').required().asUrlString(),
};
