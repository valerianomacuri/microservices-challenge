import 'dotenv/config';
import * as env from 'env-var';

// Validación de variables de entorno
export const envs = {
  ordersPort: env.get('ORDERS_PORT').required().asPortNumber(),
  jwtSecret: env.get('JWT_SECRET').required().asString(),
  mysqlUrl: env.get('MYSQL_URL').required().asUrlString(),
  rabbitmqUrl: env.get('RABBITMQ_URL').required().asUrlString(),
};
