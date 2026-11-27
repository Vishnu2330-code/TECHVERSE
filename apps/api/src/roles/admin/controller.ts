import { Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { CompanyModel } from '../../shared/models/company.model';
import { MembershipModel } from '../../shared/models/membership.model';
import { UserModel } from '../../shared/models/user.model';
import { AuditLogModel } from '../../shared/models/audit-log.model';
import { logAuditEvent } from '../../middleware/audit-logger';
import {
  UpdateCompanySettingsSchema,
  InviteUserSchema,
} from '@techverse/contracts';

export async function getCompanySettings(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const company = await CompanyModel.findById(req.activeCompany!._id);
    res.status(200).json({ success: true, data: company });
  } catch (error) {
    next(error);
  }
}

export async function updateCompanySettings(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = UpdateCompanySettingsSchema.parse(req.body);
    const company = await CompanyModel.findByIdAndUpdate(
      req.activeCompany!._id,
      { $set: parsed },
      { new: true }
    );

    await logAuditEvent(req, 'UPDATE_COMPANY_SETTINGS', 'Company', req.activeCompany!._id, parsed);

    res.status(200).json({ success: true, data: company });
  } catch (error) {
    next(error);
  }
}

export async function listMemberships(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const memberships = await MembershipModel.find({
      companyId: req.activeCompany!._id,
    }).populate('userId', 'fullName email avatarUrl isSystemAdmin');

    res.status(200).json({ success: true, data: memberships });
  } catch (error) {
    next(error);
  }
}

export async function inviteUser(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, fullName, role, department, clientOrgId } = InviteUserSchema.parse(req.body);

    let user = await UserModel.findOne({ email: email.toLowerCase() });
    if (!user) {
      const defaultPassword = 'ChangeMe2026!';
      const passwordHash = await bcrypt.hash(defaultPassword, 10);
      user = await UserModel.create({
        email: email.toLowerCase(),
        passwordHash,
        fullName,
      });
    }

    const existingMembership = await MembershipModel.findOne({
      companyId: req.activeCompany!._id,
      userId: user._id,
      role,
    });

    if (existingMembership) {
      res.status(409).json({
        success: false,
        error: {
          code: 'MEMBERSHIP_EXISTS',
          message: 'User already has this role in the company',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const membership = await MembershipModel.create({
      companyId: req.activeCompany!._id,
      userId: user._id,
      role,
      department,
      clientOrgId: clientOrgId ? clientOrgId : undefined,
      status: 'ACTIVE',
    });

    await logAuditEvent(req, 'INVITE_USER_ROLE', 'Membership', membership._id, {
      userId: user._id,
      role,
    });

    res.status(201).json({
      success: true,
      data: {
        membership,
        user: { id: user._id, email: user.email, fullName: user.fullName },
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function updateMembershipRole(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const membershipId = req.params.id;
    const { role, department } = req.body;

    const membership = await MembershipModel.findOneAndUpdate(
      { _id: membershipId, companyId: req.activeCompany!._id },
      { $set: { role, department } },
      { new: true }
    );

    if (!membership) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Membership not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'UPDATE_MEMBERSHIP_ROLE', 'Membership', membership._id, { role });

    res.status(200).json({ success: true, data: membership });
  } catch (error) {
    next(error);
  }
}

export async function updateMembershipStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const membershipId = req.params.id;
    const { status } = req.body;

    const membership = await MembershipModel.findOneAndUpdate(
      { _id: membershipId, companyId: req.activeCompany!._id },
      { $set: { status } },
      { new: true }
    );

    if (!membership) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Membership not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'UPDATE_MEMBERSHIP_STATUS', 'Membership', membership._id, { status });

    res.status(200).json({ success: true, data: membership });
  } catch (error) {
    next(error);
  }
}

export async function getAuditLogs(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const logs = await AuditLogModel.find({ companyId: req.activeCompany!._id })
      .sort({ timestamp: -1 })
      .limit(100)
      .populate('actorUserId', 'fullName email');

    res.status(200).json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
}
