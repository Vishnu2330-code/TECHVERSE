import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authenticate';
import { RecordScope } from '@techverse/contracts';

export function enforceScope(requiredScope: RecordScope) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const membership = req.membership;

    if (!membership && requiredScope !== 'own_record') {
      res.status(403).json({
        success: false,
        error: {
          code: 'SCOPE_ACCESS_DENIED',
          message: `Active membership required to enforce scope "${requiredScope}"`,
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    // Attach scope metadata for controllers to apply to Mongoose filters
    (req as unknown as { recordScope: RecordScope }).recordScope = requiredScope;
    next();
  };
}
