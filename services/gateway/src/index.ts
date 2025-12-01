import './instrument';
import express from 'express';
import morgan from 'morgan';
import helmet from 'helmet';
import cors from 'cors';
import { envs } from './envs';
import { proxyRoutes } from './proxy.config';
import { setupProxyMiddleware } from './proxy.middleware';
import { errorHandler, jwtMiddleware } from './auth.middleware';
import * as Sentry from '@sentry/node';

const app = express();

// ===== Security & Logging =====
app.use(helmet());
app.use(morgan('combined'));

// ===== Health Check =====
app.get('/health', (_, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    services: proxyRoutes.map((r) => ({
      path: r.path,
      description: r.description,
      requiresAuth: r.requiresAuth,
    })),
  });
});

// ===== Authentication =====
app.use(jwtMiddleware);

// ===== Proxy Routes =====
setupProxyMiddleware(app);

// ✅ HANDLER OFICIAL V10 (OBLIGATORIO)
Sentry.setupExpressErrorHandler(app);

// ===== Error Handler =====
app.use(errorHandler);

// ===== 404 Handler =====
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.url} not found`,
    availableRoutes: proxyRoutes.map((r) => r.path),
  });
});

// ===== Start Server =====
const port = envs.gatewayPort;

const server = app.listen(port, () => {
  console.log('='.repeat(50));
  console.log('🚀 API Gateway Started Successfully');
  console.log('='.repeat(50));
  console.log(`📍 Port: ${port}`);
  console.log(`🌍 Environment: ${envs.nodeEnv}`);
  console.log(`🔒 JWT Validation: Enabled`);
  console.log('='.repeat(50));
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('\n[Shutdown] Received SIGTERM, closing server gracefully...');
  server.close(() => {
    console.log('[Shutdown] Server closed');
    process.exit(0);
  });
});
