import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { JobOpeningModel } from '../../shared/models/job-opening.model';
import { JobApplicationModel } from '../../shared/models/job-application.model';
import { logAuditEvent } from '../../middleware/audit-logger';
import {
  CreateJobOpeningSchema,
  ScheduleInterviewSchema,
  PrepareOfferSchema,
} from '@techverse/contracts';

export async function listOpenings(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const openings = await JobOpeningModel.find({
      companyId: req.activeCompany!._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: openings });
  } catch (error) {
    next(error);
  }
}

export async function createOpening(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = CreateJobOpeningSchema.parse(req.body);

    const opening = await JobOpeningModel.create({
      companyId: req.activeCompany!._id,
      title: parsed.title,
      department: parsed.department,
      employmentType: parsed.employmentType,
      requirements: parsed.requirements,
      minExperienceYears: parsed.minExperienceYears,
      salaryRange: {
        minCents: parsed.salaryMinCents,
        maxCents: parsed.salaryMaxCents,
        currency: parsed.currency,
      },
      status: 'PUBLISHED',
    });

    await logAuditEvent(req, 'CREATE_JOB_OPENING', 'JobOpening', opening._id, { title: parsed.title });

    res.status(201).json({ success: true, data: opening });
  } catch (error) {
    next(error);
  }
}

export async function listApplications(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const applications = await JobApplicationModel.find({
      companyId: req.activeCompany!._id,
    })
      .populate('jobOpeningId', 'title department')
      .populate('candidateUserId', 'fullName email phone');

    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    next(error);
  }
}

export async function scheduleInterview(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = ScheduleInterviewSchema.parse(req.body);

    const application = await JobApplicationModel.findOne({
      _id: parsed.applicationId,
      companyId: req.activeCompany!._id,
    });

    if (!application) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Job application not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    application.status = 'INTERVIEW_SCHEDULED';
    application.interviews.push({
      scheduledAt: new Date(parsed.scheduledAt),
      interviewerUserId: parsed.interviewerUserId as any,
      meetingLink: parsed.meetingLink,
      roundName: parsed.roundName,
    });

    await application.save();

    await logAuditEvent(req, 'SCHEDULE_INTERVIEW', 'JobApplication', application._id, {
      roundName: parsed.roundName,
    });

    res.status(200).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
}

export async function prepareOffer(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = PrepareOfferSchema.parse(req.body);

    const application = await JobApplicationModel.findOne({
      _id: parsed.applicationId,
      companyId: req.activeCompany!._id,
    });

    if (!application) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Job application not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    application.status = 'OFFER_PREPARED';
    application.offerDetails = {
      salaryCents: parsed.salaryCents,
      currency: parsed.currency,
      startDate: new Date(parsed.startDate),
      expiryDate: new Date(parsed.expiryDate),
      notes: parsed.notes,
    };

    await application.save();

    await logAuditEvent(req, 'PREPARE_OFFER', 'JobApplication', application._id, {
      salaryCents: parsed.salaryCents,
    });

    res.status(200).json({ success: true, data: application });
  } catch (error) {
    next(error);
  }
}
