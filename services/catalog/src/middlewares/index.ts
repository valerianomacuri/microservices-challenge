import { NextFunction, Request, Response } from 'express';
import jwt, { JwtPayload } from 'jsonwebtoken';
import { envs } from '../envs';

interface AuthRequest extends Request {
  user?: string | JwtPayload;
  auth?: string;
}

export const authMiddleware = (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  const token = auth.split(' ')[1];
  try {
    const payload = jwt.verify(token, envs.jwtSecret, {
      algorithms: ['HS256'],
    });
    req.user = payload; // guarda info del JWT para usarla en rutas
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Invalid token' });
  }
};
