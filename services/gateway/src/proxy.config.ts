import { Options } from 'http-proxy-middleware';
import { envs } from './envs';
import * as Sentry from '@sentry/node';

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

  /**
   * ✅ ERRORES DE CONEXIÓN ENTRE GATEWAY Y MICROSERVICIO
   */
  onError: (err, req: any, res: any) => {
    Sentry.withScope((scope) => {
      scope.setLevel('fatal');
      scope.setTag('layer', 'api-gateway');
      scope.setTag('type', 'proxy-error');

      scope.setContext('request', {
        method: req.method,
        url: req.url,
        headers: req.headers,
      });

      if (req.auth) {
        scope.setUser({
          id: req.auth.sub,
          email: req.auth.email,
        });
      }

      scope.setExtra('targetService', req.originalUrl);
      scope.setExtra('timeout', proxyOptions.timeout);

      Sentry.captureException(err);
    });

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

  /**
   * ✅ REQUEST SALIENTE HACIA EL MICROSERVICIO
   */
  onProxyReq: (proxyReq, req: any) => {
    const user = req.auth?.sub || 'anonymous';

    console.log(
      `[Proxy] ${req.method} ${req.url} → ${proxyReq.path} | User: ${user}`,
    );

    // Forward de headers de autenticación
    if (req.auth) {
      proxyReq.setHeader('X-User-Id', req.auth.sub);
      proxyReq.setHeader('X-User-Email', req.auth.email);
    }

    // Guardamos tiempo de inicio para métricas
    req.startTime = Date.now();
  },

  /**
   * ✅ RESPUESTA DEL MICROSERVICIO
   */
  onProxyRes: (proxyRes, req: any) => {
    const duration = Date.now() - req.startTime;

    console.log(
      `[Response] ${req.method} ${req.url} - ${proxyRes.statusCode} (${duration}ms)`,
    );

    /**
     * ✅ CAPTURAR ERRORES HTTP 5XX DEL MICROSERVICIO (ESTO NO DISPARA onError)
     */
    if (proxyRes.statusCode && proxyRes.statusCode >= 500) {
      Sentry.withScope((scope) => {
        scope.setLevel('error');
        scope.setTag('layer', 'microservice');
        scope.setTag('type', 'http-5xx');

        scope.setContext('request', {
          method: req.method,
          url: req.url,
        });

        scope.setContext('response', {
          statusCode: proxyRes.statusCode,
          duration,
        });

        if (req.auth) {
          scope.setUser({
            id: req.auth.sub,
            email: req.auth.email,
          });
        }

        Sentry.captureMessage(
          `Microservice error ${proxyRes.statusCode} on ${req.url}`,
        );
      });
    }
  },
};
