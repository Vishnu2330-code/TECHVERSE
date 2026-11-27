import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { ProjectModel } from '../../shared/models/project.model';
import { MilestoneModel } from '../../shared/models/milestone.model';
import { logAuditEvent } from '../../middleware/audit-logger';
import {
  CreateProjectSchema,
  StaffProjectSchema,
  CreateMilestoneSchema,
} from '@techverse/contracts';

export async function listProjects(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const projects = await ProjectModel.find({
      companyId: req.activeCompany!._id,
      projectManagerUserId: req.user!._id,
    })
      .populate('clientOrgId', 'name billingEmail')
      .populate('teamMemberUserIds', 'fullName email avatarUrl');

    res.status(200).json({ success: true, data: projects });
  } catch (error) {
    next(error);
  }
}

export async function createProject(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = CreateProjectSchema.parse(req.body);
    const companyId = req.activeCompany!._id;

    const project = await ProjectModel.create({
      companyId,
      clientOrgId: parsed.clientOrgId,
      name: parsed.name,
      code: parsed.code,
      description: parsed.description,
      budgetCents: parsed.budgetCents,
      currency: parsed.currency,
      billingType: parsed.billingType,
      projectManagerUserId: parsed.projectManagerUserId,
      teamMemberUserIds: parsed.teamMemberUserIds || [],
      startDate: new Date(parsed.startDate),
      endDate: parsed.endDate ? new Date(parsed.endDate) : undefined,
      status: 'ACTIVE',
    });

    await logAuditEvent(req, 'CREATE_PROJECT', 'Project', project._id, { code: parsed.code });

    res.status(201).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
}

export async function staffProject(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const projectId = req.params.id;
    const { teamMemberUserIds } = StaffProjectSchema.parse(req.body);

    const project = await ProjectModel.findOneAndUpdate(
      { _id: projectId, companyId: req.activeCompany!._id },
      { $addToSet: { teamMemberUserIds: { $each: teamMemberUserIds } } },
      { new: true }
    ).populate('teamMemberUserIds', 'fullName email avatarUrl');

    if (!project) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Project not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'STAFF_PROJECT', 'Project', project._id, { teamMemberUserIds });

    res.status(200).json({ success: true, data: project });
  } catch (error) {
    next(error);
  }
}

export async function createMilestone(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = CreateMilestoneSchema.parse(req.body);
    const companyId = req.activeCompany!._id;

    const milestone = await MilestoneModel.create({
      companyId,
      projectId: parsed.projectId,
      title: parsed.title,
      description: parsed.description,
      amountCents: parsed.amountCents,
      currency: parsed.currency,
      dueDate: new Date(parsed.dueDate),
      status: 'PENDING',
    });

    await logAuditEvent(req, 'CREATE_MILESTONE', 'Milestone', milestone._id, { title: parsed.title });

    res.status(201).json({ success: true, data: milestone });
  } catch (error) {
    next(error);
  }
}

export async function submitMilestoneForClientSignoff(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const milestoneId = req.params.id;

    const milestone = await MilestoneModel.findOneAndUpdate(
      { _id: milestoneId, companyId: req.activeCompany!._id },
      { $set: { status: 'SUBMITTED_TO_CLIENT' } },
      { new: true }
    );

    if (!milestone) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Milestone not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'SUBMIT_MILESTONE_FOR_SIGNOFF', 'Milestone', milestone._id);

    res.status(200).json({ success: true, data: milestone });
  } catch (error) {
    next(error);
  }
}
