import { Express, Request, Response, NextFunction } from 'express';
import { createProxyMiddleware } from 'http-proxy-middleware';
import { proxyOptions, proxyRoutes } from './proxy.config';

export function setupProxyMiddleware(app: Express): void {
  proxyRoutes.forEach(
    ({ path, target, pathRewrite, description, requiresAuth }) => {
      console.log(`[Setup] ${description}`);
      console.log(`  Path: ${path}`);
      console.log(`  Target: ${target}`);
      console.log(`  Auth Required: ${requiresAuth ? 'Yes' : 'No'}`);

      // Middleware para medir tiempo
      app.use(path, (req: Request, _res: Response, next: NextFunction) => {
        (req as any).startTime = Date.now();
        next();
      });

      app.use(
        path,
        createProxyMiddleware({
          ...proxyOptions,
          target,
          pathRewrite,
        }),
      );
    },
  );

  console.log(
    `\n[Proxy] ✓ ${proxyRoutes.length} routes configured successfully\n`,
  );
}
