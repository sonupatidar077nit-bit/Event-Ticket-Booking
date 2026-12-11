import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { ForbiddenError, UnauthorizedError } from '../errors/AppError';
import { JwtUserPayload, UserRole } from '../types/models';

export interface AuthenticatedRequest extends Request {
  user?: JwtUserPayload;
}

/**
 * Verifies the Bearer JWT token and attaches the decoded user payload to req.user.
 */
export function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return next(new UnauthorizedError('Missing or malformed authorization token'));
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) {
    return next(new UnauthorizedError('Missing authorization token'));
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret) as JwtUserPayload;
    req.user = decoded;
    next();
  } catch {
    next(new UnauthorizedError('Invalid or expired authorization token'));
  }
}

/**
 * Restricts route access to users possessing one of the allowed roles.
 */
export function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError('Authentication required'));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('Admin privileges are required for this action'));
    }
    next();
  };
}
