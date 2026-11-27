import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { ProjectModel } from '../../shared/models/project.model';
import { InvoiceModel } from '../../shared/models/invoice.model';
import { EmployeeProfileModel } from '../../shared/models/employee-profile.model';
import { PayrollRunModel } from '../../shared/models/payroll-run.model';
import { logAuditEvent } from '../../middleware/audit-logger';

export async function getCeoKpis(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const companyId = req.activeCompany!._id;

    const [activeProjectsCount, activeEmployeesCount, invoices, pendingPayrollCount] = await Promise.all([
      ProjectModel.countDocuments({ companyId, status: 'ACTIVE' }),
      EmployeeProfileModel.countDocuments({ companyId, employmentStatus: 'ACTIVE' }),
      InvoiceModel.find({ companyId }),
      PayrollRunModel.countDocuments({ companyId, status: 'SUBMITTED_FOR_REVIEW' }),
    ]);

    let totalRevenueCents = 0;
    let pendingInvoicedCents = 0;
    let overdueInvoicedCents = 0;

    for (const inv of invoices) {
      if (inv.status === 'PAID') {
        totalRevenueCents += inv.totalCents;
      } else if (inv.status === 'ISSUED') {
        pendingInvoicedCents += inv.totalCents;
      } else if (inv.status === 'OVERDUE') {
        overdueInvoicedCents += inv.totalCents;
      }
    }

    res.status(200).json({
      success: true,
      data: {
        activeProjectsCount,
        activeEmployeesCount,
        totalRevenueCents,
        pendingInvoicedCents,
        overdueInvoicedCents,
        pendingPayrollCount,
        currency: req.activeCompany!.currency,
      },
    });
  } catch (error) {
    next(error);
  }
}

export async function listPendingPayrollApprovals(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const companyId = req.activeCompany!._id;
    const pendingRuns = await PayrollRunModel.find({
      companyId,
      status: 'SUBMITTED_FOR_REVIEW',
    })
      .populate('periodId')
      .populate('initiatedByUserId', 'fullName email');

    res.status(200).json({
      success: true,
      data: pendingRuns,
    });
  } catch (error) {
    next(error);
  }
}

export async function signoffPayrollRun(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const companyId = req.activeCompany!._id;
    const runId = req.params.id;

    const run = await PayrollRunModel.findOne({
      _id: runId,
      companyId,
      status: 'SUBMITTED_FOR_REVIEW',
    });

    if (!run) {
      res.status(404).json({
        success: false,
        error: {
          code: 'PAYROLL_RUN_NOT_FOUND',
          message: 'Payroll run is not pending executive review',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    run.status = 'APPROVED';
    run.approvedByUserId = req.user!._id;
    await run.save();

    await logAuditEvent(req, 'PAYROLL_APPROVED_BY_CEO', 'PayrollRun', run._id, {
      totalNetCents: run.totalNetCents,
    });

    res.status(200).json({
      success: true,
      data: run,
      message: 'Payroll run has been officially signed off by CEO',
    });
  } catch (error) {
    next(error);
  }
}
