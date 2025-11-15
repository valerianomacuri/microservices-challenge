import express from 'express';
import morgan from 'morgan';
import { createProxyMiddleware } from 'http-proxy-middleware';
import axios from 'axios';
import { expressjwt } from 'express-jwt';
import { envs } from './envs';

const app = express();
app.use(express.json());
app.use(morgan('dev'));

// --- JWT Authentication middleware ---
const checkJwt = expressjwt({
  secret: envs.jwtSecret,
  algorithms: ['HS256'],
}).unless({
  path: [
    '/health',
    '/api/auth/login',
    '/api/auth/register',
    '/api/auth/refresh',
    '/api/catalog',
  ],
});

app.use(checkJwt);

// --- Health check ---
app.get('/health', (_, res) => res.json({ ok: true }));

// --- Helper: get service address from Consul ---
async function getServiceAddress(serviceName: string): Promise<string> {
  try {
    const res = await axios.get(
      `http://localhost:8500/v1/health/service/${serviceName}?passing`,
    );
    const services = res.data;
    if (!services || services.length === 0)
      throw new Error('Service not found');

    // Elegir la primera instancia saludable (puedes hacer round-robin aquí)
    const instance = services[0].Service;
    return `http://${instance.Address}:${instance.Port}`;
  } catch (err) {
    console.error(`Error fetching ${serviceName} from Consul:`, err);
    throw err;
  }
}

// --- Proxy middleware dinámico ---
function dynamicProxy(serviceName: string) {
  return async (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    try {
      const target = await getServiceAddress(serviceName);
      createProxyMiddleware({
        target,
        changeOrigin: true,
        pathRewrite: { [`^/api/${serviceName}`]: '' },
      })(req, res, next);
    } catch (err) {
      res.status(502).json({ error: 'Service unavailable' });
    }
  };
}

// --- REST API routes proxy ---
app.use('/api/auth', dynamicProxy('auth'));
app.use('/api/catalog', dynamicProxy('catalog'));
app.use('/api/orders', dynamicProxy('orders'));

// --- GraphQL route proxy (Catalog) ---
app.use('/graphql', dynamicProxy('catalog'));

// --- Start Gateway ---
const port = envs.gatewayPort;
app.listen(port, () => {
  console.log(`Gateway listening on http://localhost:${port}`);
});
