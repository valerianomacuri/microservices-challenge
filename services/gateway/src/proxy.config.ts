import { Options } from 'http-proxy-middleware';
import { envs } from './envs';

export interface ProxyRoute {
  path: string;
  target: string;
  pathRewrite?: Record<string, string>;
  description: string;
  requiresAuth?: boolean;
}

export const proxyRoutes: ProxyRoute[] = [
  {
    path: '/graphql',
    target: envs.catalogServiceUrl,
    pathRewrite: { '^/graphql': '/graphql' },
    description: 'GraphQL Catalog Service',
    requiresAuth: false,
  },
  {
    path: '/api/auth',
    target: envs.authServiceUrl,
    pathRewrite: { '^/api': '' },
    description: 'Authentication Service',
    requiresAuth: false,
  },
  {
    path: '/api/products',
    target: envs.catalogServiceUrl,
    pathRewrite: { '^/api': '' },
    description: 'Product Catalog Service',
    requiresAuth: false,
  },
  {
    path: '/api/orders',
    target: envs.ordersServiceUrl,
    pathRewrite: { '^/api': '' },
    description: 'Orders Management Service',
    requiresAuth: true,
  },
];

export const proxyOptions: Partial<Options> = {
  changeOrigin: true,
  timeout: 30000, // 30 segundos
  proxyTimeout: 30000,

  onError: (err, req, res) => {
    console.error(`[Proxy Error] ${req.method} ${req.url}:`, err.message);

    if (!res.headersSent) {
      res.writeHead(502, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          error: 'Bad Gateway',
          message:
            'The service is temporarily unavailable. Please try again later.',
          timestamp: new Date().toISOString(),
        }),
      );
    }
  },

  onProxyReq: (proxyReq, req) => {
    const user = (req as any).auth?.sub || 'anonymous';
    console.log(
      `[Proxy] ${req.method} ${req.url} → ${proxyReq.path} | User: ${user}`,
    );

    // Forward auth headers
    if ((req as any).auth) {
      proxyReq.setHeader('X-User-Id', (req as any).auth.sub || '');
      proxyReq.setHeader('X-User-Email', (req as any).auth.email || '');
    }
  },

  onProxyRes: (proxyRes, req) => {
    const duration = Date.now() - (req as any).startTime;
    console.log(
      `[Response] ${req.method} ${req.url} - ${proxyRes.statusCode} (${duration}ms)`,
    );
  },
};
