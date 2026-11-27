import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { InvoiceModel } from '../../shared/models/invoice.model';
import { TimesheetWeekModel } from '../../shared/models/timesheet-week.model';
import { MilestoneModel } from '../../shared/models/milestone.model';
import { PayrollRunModel } from '../../shared/models/payroll-run.model';
import { logAuditEvent } from '../../middleware/audit-logger';
import { GenerateInvoiceSchema, RecordPaymentSchema } from '@techverse/contracts';

export async function getBillingQueue(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const companyId = req.activeCompany!._id;

    // Unbilled approved timesheet items
    const timesheetWeeks = await TimesheetWeekModel.find({
      companyId,
      status: 'APPROVED',
      'entries.isBillable': true,
      'entries.invoiceId': { $exists: false },
    })
      .populate('userId', 'fullName email')
      .populate('entries.projectId', 'name code');

    // Milestones approved by client but not invoiced
    const unbilledMilestones = await MilestoneModel.find({
      companyId,
      status: 'CLIENT_APPROVED',
    }).populate('projectId', 'name code');

    res.status(200).json({
      success: true,
      data: {
        timesheetWeeks,
        unbilledMilestones,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function generateInvoice(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = GenerateInvoiceSchema.parse(req.body);
    const companyId = req.activeCompany!._id;

    const invoiceCount = await InvoiceModel.countDocuments({ companyId });
    const invoiceNumber = `INV-${String(invoiceCount + 1).padStart(5, '0')}`;

    let subtotalCents = 0;
    const lineItems: any[] = [];

    if (parsed.customLineItems && parsed.customLineItems.length > 0) {
      for (const item of parsed.customLineItems) {
        const total = item.quantity * item.unitPriceCents;
        subtotalCents += total;
        lineItems.push({
          description: item.description,
          quantity: item.quantity,
          unitPriceCents: item.unitPriceCents,
          totalCents: total,
        });
      }
    }

    if (parsed.includeMilestoneIds && parsed.includeMilestoneIds.length > 0) {
      const milestones = await MilestoneModel.find({
        _id: { $in: parsed.includeMilestoneIds },
        companyId,
      });

      for (const m of milestones) {
        subtotalCents += m.amountCents;
        lineItems.push({
          description: `Milestone: ${m.title}`,
          quantity: 1,
          unitPriceCents: m.amountCents,
          totalCents: m.amountCents,
          milestoneId: m._id,
        });
        m.status = 'INVOICED';
        await m.save();
      }
    }

    const taxCents = Math.round(subtotalCents * 0.1); // 10% standard tax
    const totalCents = subtotalCents + taxCents;

    const invoice = await InvoiceModel.create({
      companyId,
      clientOrgId: parsed.clientOrgId,
      projectId: parsed.projectId,
      invoiceNumber,
      issueDate: new Date(parsed.issueDate),
      dueDate: new Date(parsed.dueDate),
      status: 'DRAFT',
      currency: parsed.currency,
      subtotalCents,
      taxCents,
      totalCents,
      lineItems,
      paymentRecords: [],
    });

    await logAuditEvent(req, 'GENERATE_INVOICE', 'Invoice', invoice._id, {
      invoiceNumber,
      totalCents,
    });

    res.status(201).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
}

export async function listInvoices(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const invoices = await InvoiceModel.find({
      companyId: req.activeCompany!._id,
    })
      .populate('clientOrgId', 'name billingEmail')
      .populate('projectId', 'name code')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: invoices });
  } catch (error) {
    next(error);
  }
}

export async function issueInvoice(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const invoiceId = req.params.id;
    const invoice = await InvoiceModel.findOneAndUpdate(
      { _id: invoiceId, companyId: req.activeCompany!._id, status: 'DRAFT' },
      { $set: { status: 'ISSUED' } },
      { new: true }
    );

    if (!invoice) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Draft invoice not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'ISSUE_INVOICE', 'Invoice', invoice._id, {
      invoiceNumber: invoice.invoiceNumber,
    });

    res.status(200).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
}

export async function recordPayment(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const invoiceId = req.params.id;
    const parsed = RecordPaymentSchema.parse(req.body);

    const invoice = await InvoiceModel.findOne({
      _id: invoiceId,
      companyId: req.activeCompany!._id,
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

    invoice.paymentRecords.push({
      amountCents: parsed.amountCents,
      currency: parsed.currency,
      method: parsed.method as any,
      reference: parsed.reference,
      recordedByUserId: req.user!._id,
      paymentDate: new Date(parsed.paymentDate),
    } as any);

    const totalPaidCents = invoice.paymentRecords.reduce((acc, p) => acc + p.amountCents, 0);
    if (totalPaidCents >= invoice.totalCents) {
      invoice.status = 'PAID';
    }

    await invoice.save();

    await logAuditEvent(req, 'RECORD_PAYMENT', 'Invoice', invoice._id, {
      amountCents: parsed.amountCents,
      reference: parsed.reference,
    });

    res.status(200).json({ success: true, data: invoice });
  } catch (error) {
    next(error);
  }
}

export async function listPayrollReviews(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const runs = await PayrollRunModel.find({
      companyId: req.activeCompany!._id,
      status: { $in: ['SUBMITTED_FOR_REVIEW', 'APPROVED', 'ISSUED'] },
    })
      .populate('periodId')
      .populate('initiatedByUserId', 'fullName email');

    res.status(200).json({ success: true, data: runs });
  } catch (error) {
    next(error);
  }
}

export async function approvePayrollReview(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const runId = req.params.id;
    const run = await PayrollRunModel.findOneAndUpdate(
      { _id: runId, companyId: req.activeCompany!._id, status: 'SUBMITTED_FOR_REVIEW' },
      { $set: { status: 'APPROVED', approvedByUserId: req.user!._id } },
      { new: true }
    );

    if (!run) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Payroll run not found or already approved',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'APPROVE_PAYROLL_FINANCE', 'PayrollRun', run._id);

    res.status(200).json({ success: true, data: run });
  } catch (error) {
    next(error);
  }
}
