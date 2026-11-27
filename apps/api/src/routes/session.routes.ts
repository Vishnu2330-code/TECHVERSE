import { Router, Response, NextFunction } from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/authenticate';
import { MembershipModel } from '../shared/models/membership.model';
import { CompanyModel } from '../shared/models/company.model';
import { SwitchContextSchema } from '@techverse/contracts';

export const sessionRouter = Router();

sessionRouter.use(authenticate);

sessionRouter.get('/me', async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user!;
    const memberships = await MembershipModel.find({
      userId: user._id,
      status: 'ACTIVE',
    }).populate('companyId');

    const companyIdHeader = req.headers['x-company-id'] as string;
    const activeRoleHeader = req.headers['x-active-role'] as string;

    let activeMembership = memberships.find(
      (m) =>
        (m.companyId as any)._id.toString() === companyIdHeader &&
        m.role === activeRoleHeader
    );

    if (!activeMembership && memberships.length > 0) {
      activeMembership = memberships[0];
    }

    const activeCompany = activeMembership ? (activeMembership.companyId as any) : null;

    res.status(200).json({
      success: true,
      data: {
        user: {
          id: user._id.toString(),
          email: user.email,
          fullName: user.fullName,
          avatarUrl: user.avatarUrl,
          isSystemAdmin: user.isSystemAdmin,
        },
        activeMembership: activeMembership
          ? {
              id: activeMembership._id.toString(),
              companyId: activeCompany._id.toString(),
              companyName: activeCompany.legalName,
              role: activeMembership.role,
              status: activeMembership.status,
              department: activeMembership.department,
              clientOrgId: activeMembership.clientOrgId?.toString(),
            }
          : null,
        activeCompany: activeCompany
          ? {
              id: activeCompany._id.toString(),
              legalName: activeCompany.legalName,
              slug: activeCompany.slug,
              currency: activeCompany.currency,
              timezone: activeCompany.timezone,
            }
          : null,
        availableMemberships: memberships.map((m) => {
          const comp = m.companyId as any;
          return {
            id: m._id.toString(),
            companyId: comp._id.toString(),
            companyName: comp.legalName,
            role: m.role,
            status: m.status,
            department: m.department,
            clientOrgId: m.clientOrgId?.toString(),
          };
        }),
      },
    });
  } catch (error) {
    next(error);
  }
});

sessionRouter.post(
  '/switch-context',
  async (req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> => {
    try {
      const { companyId, role } = SwitchContextSchema.parse(req.body);

      const membership = await MembershipModel.findOne({
        userId: req.user!._id,
        companyId,
        role,
        status: 'ACTIVE',
      }).populate('companyId');

      if (!membership) {
        res.status(403).json({
          success: false,
          error: {
            code: 'MEMBERSHIP_NOT_FOUND',
            message: `User does not possess an active "${role}" membership in the specified company`,
            timestamp: new Date().toISOString(),
            path: req.originalUrl,
          },
        });
        return;
      }

      const company = membership.companyId as any;

      res.status(200).json({
        success: true,
        data: {
          activeMembership: {
            id: membership._id.toString(),
            companyId: company._id.toString(),
            companyName: company.legalName,
            role: membership.role,
            status: membership.status,
            department: membership.department,
            clientOrgId: membership.clientOrgId?.toString(),
          },
          activeCompany: {
            id: company._id.toString(),
            legalName: company.legalName,
            slug: company.slug,
            currency: company.currency,
            timezone: company.timezone,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
);
