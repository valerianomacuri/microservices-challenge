import express from 'express';
import morgan from 'morgan';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { expressjwt } from 'express-jwt';
import { envs } from './envs';

const app = express();
app.use(morgan('combined'));

// --- JWT Authentication middleware ---
const checkJwt = expressjwt({
  secret: envs.jwtSecret,
  algorithms: ['HS256'],
}).unless({
  path: [
    '/health',
    '/graphql',
    '/api/auth/login',
    '/api/auth/register',
    '/api/products',
  ],
}); // Public endpoints

app.use(checkJwt);

// --- Health check ---
app.get('/health', (_, res) => res.json({ ok: true }));

// --- GraphQL route proxy (Catalog) ---
app.use(
  '/graphql',
  createProxyMiddleware({
    target: envs.catalogServiceUrl, // dinámico desde envs
    changeOrigin: true,
    pathRewrite: { '^/graphql': '/graphql' },
  }),
);

// --- REST API routes proxy ---
app.use(
  '/api/auth',
  createProxyMiddleware({
    target: envs.authServiceUrl, // dinámico desde envs
    changeOrigin: true,
    pathRewrite: { '^/api': '' },
  }),
);

app.use(
  '/api/products',
  createProxyMiddleware({
    target: envs.catalogServiceUrl, // dinámico desde envs
    changeOrigin: true,
    pathRewrite: { '^/api': '' },
  }),
);

app.use(
  '/api/orders',
  createProxyMiddleware({
    target: envs.ordersServiceUrl, // dinámico desde envs
    changeOrigin: true,
    pathRewrite: { '^/api': '' },
  }),
);

// --- Start Gateway ---
const port = envs.gatewayPort;
app.listen(port, () => console.log(`Gateway listening on ${port}`));
