import { DataSource } from 'typeorm';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { envs } from './envs';

// --- Configuración de TypeORM ---
export const AppDataSource = new DataSource({
  type: 'mysql',
  url: envs.mysqlUrl,
  entities: [Order, OrderItem],
  synchronize: true, // Solo en desarrollo
});
