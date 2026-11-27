import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authenticate';
import { RoleSlug } from '@techverse/contracts';

export function authorizeRole(expectedRole: RoleSlug) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHENTICATED',
          message: 'Authentication required',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    // Role candidate can operate globally or with/without company scope
    if (expectedRole !== 'candidate' && !req.activeCompany) {
      res.status(400).json({
        success: false,
        error: {
          code: 'COMPANY_CONTEXT_REQUIRED',
          message: 'X-Company-Id header is required for this role operation',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    if (req.activeRole !== expectedRole) {
      res.status(403).json({
        success: false,
        error: {
          code: 'ROLE_MISMATCH',
          message: `Active role must be "${expectedRole}", but active context is "${req.activeRole || 'NONE'}"`,
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    next();
  };
}
