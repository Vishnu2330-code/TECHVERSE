import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authenticate';
import { MembershipModel } from '../shared/models/membership.model';
import { CompanyModel } from '../shared/models/company.model';
import { RoleSlug, RoleSlugs } from '@techverse/contracts';

export async function resolveContext(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHENTICATED',
          message: 'User must be authenticated before resolving context',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const companyIdHeader = req.headers['x-company-id'] as string | undefined;
    const activeRoleHeader = req.headers['x-active-role'] as RoleSlug | undefined;

    // For candidate-specific endpoints or global session endpoints where company might be optional
    if (!companyIdHeader) {
      if (activeRoleHeader === 'candidate') {
        req.activeRole = 'candidate';
      }
      next();
      return;
    }

    const company = await CompanyModel.findById(companyIdHeader);
    if (!company || company.status !== 'ACTIVE') {
      res.status(404).json({
        success: false,
        error: {
          code: 'COMPANY_NOT_FOUND',
          message: 'The requested company does not exist or is suspended',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    req.activeCompany = company;

    if (activeRoleHeader) {
      if (!RoleSlugs.includes(activeRoleHeader)) {
        res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_ROLE',
            message: `Role "${activeRoleHeader}" is not a recognized TECHVERSE role slug`,
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
          },
        });
        return;
      }

      const membership = await MembershipModel.findOne({
        userId: req.user._id,
        companyId: company._id,
        role: activeRoleHeader,
        status: 'ACTIVE',
      });

      if (!membership) {
        res.status(403).json({
          success: false,
          error: {
            code: 'ROLE_MEMBERSHIP_NOT_FOUND',
            message: `User does not possess an active "${activeRoleHeader}" role membership in company "${company.legalName}"`,
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
          },
        });
        return;
      }

      req.membership = membership;
      req.activeRole = activeRoleHeader;
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'CONTEXT_RESOLUTION_ERROR',
        message: 'Internal error resolving tenant and role context',
        details: error instanceof Error ? error.message : undefined,
        timestamp: new Date().toISOString(),
        path: req.originalUrl,
      },
    });
  }
}
