// src/index.ts
import express from 'express';
import authRoutes from './auth.routes';
import { exec } from 'child_process';
import { envs } from './envs';

const app = express();
app.use(express.json());
app.use('/auth', authRoutes);

// Detectar si estamos en dev o prod
const isDev = process.env.NODE_ENV === 'development';

// Función para arrancar el servidor
const startServer = () => {
  app.listen(envs.authPort, () => {
    console.log(`Auth service started on http://localhost:${envs.authPort}`);
  });
};

if (isDev) {
  // Solo sincronizamos en desarrollo
  exec('npm run prisma:synchronize', (err, stdout, stderr) => {
    if (err) {
      console.error('Error syncing DB:', stderr);
      process.exit(1);
    } else {
      console.log('Database synchronized with Prisma schema');
      startServer();
    }
  });
} else {
  // En producción solo arrancamos el servidor
  startServer();
}
