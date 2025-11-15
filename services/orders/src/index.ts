// src/index.ts
import 'reflect-metadata';
import express from 'express';
import { AppDataSource } from './datasource';
import orderRoutes from './order.routes';
import { envs } from './envs';

async function main() {
  const app = express();
  app.use(express.json());
  app.use('/orders', orderRoutes);

  const port = envs.ordersPort;

  // --- Conectar a la base de datos ---
  await AppDataSource.initialize()
    .then(() => console.log('MySQL connected'))
    .catch((err) => console.error('DB connection error:', err));

  app.listen(port, () =>
    console.log(`Orders service running on http://localhost:${port}`),
  );
}

main();
