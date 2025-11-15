import { expressjwt, UnauthorizedError } from 'express-jwt';
import { Request, Response, NextFunction } from 'express';
import { envs } from './envs';

export const publicPaths = [
  // 1. Salud y métricas
  '/health',

  // 2. Autenticación (solo POST)
  { url: '/api/auth/login', methods: ['POST'] },
  { url: '/api/auth/register', methods: ['POST'] },
  { url: '/api/auth/refresh', methods: ['POST'] },

  // 3. Recursos públicos de solo lectura
  { url: '/api/products', methods: ['GET'] },
  { url: '/api/products/:id', methods: ['GET'] },

  // 4. GraphQL (si aplica)
  '/graphql',
];

export const jwtMiddleware = expressjwt({
  secret: envs.jwtSecret,
  algorithms: ['HS256'],
}).unless({ path: publicPaths });

export const errorHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  if (err instanceof UnauthorizedError) {
    console.warn(
      `[Auth] Unauthorized access attempt: ${req.method} ${req.url}`,
    );
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Invalid or missing authentication token',
      timestamp: new Date().toISOString(),
    });
  }

  console.error('[Error]', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'An unexpected error occurred',
    timestamp: new Date().toISOString(),
  });
};
