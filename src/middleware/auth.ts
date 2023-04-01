import { Request, Response, NextFunction } from 'express';
import { SessionUser } from '../types';

// Extend express-session to include our user data
declare module 'express-session' {
  interface SessionData {
    user?: SessionUser;
  }
}

/**
 * Middleware that checks if the user is authenticated.
 * Redirects to login page if not.
 */
export function requireAuth(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.user) {
    const returnTo = req.originalUrl;
    res.redirect(`/auth/login?returnTo=${encodeURIComponent(returnTo)}`);
    return;
  }
  next();
}

/**
 * Middleware that checks if the user has admin role.
 * Returns 403 if user is not an admin.
 */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.user) {
    res.redirect('/auth/login');
    return;
  }
  if (req.session.user.role !== 'admin') {
    res.status(403).render('error', {
      title: 'Forbidden',
      message: 'You do not have permission to access this page.',
      statusCode: 403,
    });
    return;
  }
  next();
}

/**
 * Middleware that checks if the user is an admin or author.
 * Authors can manage their own posts; admins can manage everything.
 */
export function requireAuthor(req: Request, res: Response, next: NextFunction): void {
  if (!req.session.user) {
    res.redirect('/auth/login');
    return;
  }
  if (req.session.user.role !== 'admin' && req.session.user.role !== 'author') {
    res.status(403).render('error', {
      title: 'Forbidden',
      message: 'You need author or admin privileges to perform this action.',
      statusCode: 403,
    });
    return;
  }
  next();
}
