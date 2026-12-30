import type { Request, Response, NextFunction } from 'express';
import { adminAuth } from '../lib/firebase-admin.ts';

export interface AuthUser {
  uid: string;
  email?: string;
  name?: string;
}

export interface AuthRequest extends Request {
  user?: AuthUser;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function resolveGuestUser(req: Request): AuthUser | null {
  const raw = req.headers['x-guest-id'];
  const guestId = typeof raw === 'string' ? raw.trim() : '';
  if (guestId && UUID_REGEX.test(guestId)) {
    return {
      uid: `guest:${guestId.toLowerCase()}`,
      email: '',
      name: '',
    };
  }
  return null;
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        req.user = {
          uid: decoded.uid,
          email: decoded.email ?? '',
          name: typeof decoded.name === 'string' ? decoded.name : '',
        };
        next();
        return;
      } catch (error) {
        console.error('Error verifying Firebase ID token:', error);
      }
    }
  }

  const guestUser = resolveGuestUser(req);
  if (guestUser) {
    req.user = guestUser;
    next();
    return;
  }

  res.status(401).json({ error: 'Unauthorized: Missing client identity' });
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        req.user = {
          uid: decoded.uid,
          email: decoded.email ?? '',
          name: typeof decoded.name === 'string' ? decoded.name : '',
        };
        next();
        return;
      } catch {
        // Fall through to guest/anonymous
      }
    }
  }

  const guestUser = resolveGuestUser(req);
  if (guestUser) {
    req.user = guestUser;
  }
  next();
};
