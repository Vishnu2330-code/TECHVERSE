import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { JobApplicationModel } from '../../shared/models/job-application.model';
import { logAuditEvent } from '../../middleware/audit-logger';

export async function getMyApplications(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const applications = await JobApplicationModel.find({
      candidateUserId: req.user!._id,
    })
      .populate('jobOpeningId', 'title department employmentType salaryRange')
      .populate('companyId', 'legalName slug')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    next(error);
  }
}

export async function getMyInterviews(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const applications = await JobApplicationModel.find({
      candidateUserId: req.user!._id,
      'interviews.0': { $exists: true },
    }).populate('jobOpeningId', 'title department');

    const interviews = applications.flatMap((app) =>
      app.interviews.map((interview) => ({
        applicationId: app._id,
        jobTitle: (app.jobOpeningId as any)?.title,
        scheduledAt: interview.scheduledAt,
        meetingLink: interview.meetingLink,
        roundName: interview.roundName,
      }))
    );

    res.status(200).json({ success: true, data: interviews });
  } catch (error) {
    next(error);
  }
}

export async function getMyOffers(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const applications = await JobApplicationModel.find({
      candidateUserId: req.user!._id,
      status: { $in: ['OFFER_PREPARED', 'OFFER_SENT', 'OFFER_ACCEPTED'] },
    })
      .populate('jobOpeningId', 'title department')
      .populate('companyId', 'legalName currency');

    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    next(error);
  }
}

export async function acceptOffer(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const applicationId = req.params.id;

    const application = await JobApplicationModel.findOne({
      _id: applicationId,
      candidateUserId: req.user!._id,
      status: { $in: ['OFFER_PREPARED', 'OFFER_SENT'] },
    });

    if (!application) {
      res.status(404).json({
        success: false,
        error: {
          code: 'OFFER_NOT_FOUND',
          message: 'Offer not found or not in pending acceptance state',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    application.status = 'OFFER_ACCEPTED';
    await application.save();

    await logAuditEvent(req, 'ACCEPT_OFFER', 'JobApplication', application._id);

    res.status(200).json({
      success: true,
      data: application,
      message: 'Congratulations! Offer accepted. Welcome to TECHVERSE!',
    });
  } catch (error) {
    next(error);
  }
}
