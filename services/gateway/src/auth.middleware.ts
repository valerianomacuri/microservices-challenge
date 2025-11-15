import { expressjwt, UnauthorizedError } from 'express-jwt';
import { Request, Response, NextFunction } from 'express';
import { envs } from './envs';

export const publicPaths = [
  '/health',
  '/graphql',
  '/api/auth/login',
  '/api/auth/register',
  '/api/products',
];

export const jwtMiddleware = expressjwt({
  secret: envs.jwtSecret,
  algorithms: ['HS256'],
  credentialsRequired: false, // Permite pasar sin token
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
