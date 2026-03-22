import { Request, Response, NextFunction } from 'express';

/**
 * If RECRUITER_API_KEY is set, requires Authorization: Bearer <key>.
 * If unset (typical local dev), the route stays open — use a reverse proxy or BFF in production.
 */
export function optionalRecruiterAuth(req: Request, res: Response, next: NextFunction): void {
  const key = process.env.RECRUITER_API_KEY;
  if (!key) {
    next();
    return;
  }
  const auth = req.headers.authorization;
  if (!auth || auth !== `Bearer ${key}`) {
    res.status(401).json({ error: { message: 'No autorizado.' } });
    return;
  }
  next();
}
