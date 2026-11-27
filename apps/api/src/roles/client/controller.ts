import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { ProjectModel } from '../../shared/models/project.model';
import { MilestoneModel } from '../../shared/models/milestone.model';
import { InvoiceModel } from '../../shared/models/invoice.model';
import { logAuditEvent } from '../../middleware/audit-logger';

export async function getClientProjects(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const companyId = req.activeCompany!._id;
    const clientOrgId = req.membership?.clientOrgId;

    if (!clientOrgId) {
      res.status(403).json({
        success: false,
        error: {
          code: 'NO_CLIENT_ORG_LINK',
          message: 'Client account is not linked to any Client Organization',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const projects = await ProjectModel.find({
      companyId,
      clientOrgId,
    }).populate('projectManagerUserId', 'fullName email');

    res.status(200).json({ success: true, data: projects });
  } catch (error) {
    next(error);
  }
}

export async function signoffMilestone(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const milestoneId = req.params.id;
    const { approved, notes } = req.body;

    const milestone = await MilestoneModel.findOne({
      _id: milestoneId,
      companyId: req.activeCompany!._id,
      status: 'SUBMITTED_TO_CLIENT',
    });

    if (!milestone) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Milestone deliverable not found or not submitted to client',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    milestone.status = approved ? 'CLIENT_APPROVED' : 'CLIENT_DISPUTED';
    milestone.clientSignoffAt = new Date();
    milestone.clientSignoffNotes = notes;
    await milestone.save();

    await logAuditEvent(req, 'CLIENT_SIGNOFF_MILESTONE', 'Milestone', milestone._id, {
      approved,
      notes,
    });

    res.status(200).json({
      success: true,
      data: milestone,
      message: approved ? 'Milestone approved' : 'Milestone marked as disputed',
    });
  } catch (error) {
    next(error);
  }
}

export async function getClientInvoices(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const companyId = req.activeCompany!._id;
    const clientOrgId = req.membership?.clientOrgId;

    if (!clientOrgId) {
      res.status(403).json({
        success: false,
        error: {
          code: 'NO_CLIENT_ORG_LINK',
          message: 'Client account not linked to an organization',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const invoices = await InvoiceModel.find({
      companyId,
      clientOrgId,
      status: { $in: ['ISSUED', 'PAID', 'OVERDUE'] },
    }).sort({ issueDate: -1 });

    res.status(200).json({ success: true, data: invoices });
  } catch (error) {
    next(error);
  }
}

export async function confirmInvoicePayment(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const invoiceId = req.params.id;
    const { reference, notes } = req.body;

    const invoice = await InvoiceModel.findOne({
      _id: invoiceId,
      companyId: req.activeCompany!._id,
      clientOrgId: req.membership?.clientOrgId,
    });

    if (!invoice) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Invoice not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'CLIENT_CONFIRM_PAYMENT', 'Invoice', invoice._id, {
      reference,
      notes,
    });

    res.status(200).json({
      success: true,
      data: invoice,
      message: 'Payment notification sent to Finance Officer for verification',
    });
  } catch (error) {
    next(error);
  }
}
