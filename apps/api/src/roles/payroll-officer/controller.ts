import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { PayrollPeriodModel } from '../../shared/models/payroll-period.model';
import { PayrollRunModel } from '../../shared/models/payroll-run.model';
import { PayslipModel } from '../../shared/models/payslip.model';
import { EmployeeProfileModel } from '../../shared/models/employee-profile.model';
import { AttendanceRecordModel } from '../../shared/models/attendance-record.model';
import { logAuditEvent } from '../../middleware/audit-logger';
import { ExecutePayrollRunSchema } from '@techverse/contracts';

export async function listPeriods(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const periods = await PayrollPeriodModel.find({
      companyId: req.activeCompany!._id,
    }).sort({ startDate: -1 });

    res.status(200).json({ success: true, data: periods });
  } catch (error) {
    next(error);
  }
}

export async function createPeriod(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, startDate, endDate } = req.body;
    const period = await PayrollPeriodModel.create({
      companyId: req.activeCompany!._id,
      name,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
    });

    res.status(201).json({ success: true, data: period });
  } catch (error) {
    next(error);
  }
}

export async function executePayrollRun(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { periodId } = ExecutePayrollRunSchema.parse(req.body);
    const companyId = req.activeCompany!._id;

    const period = await PayrollPeriodModel.findOne({ _id: periodId, companyId });
    if (!period) {
      res.status(404).json({
        success: false,
        error: {
          code: 'PERIOD_NOT_FOUND',
          message: 'Payroll period not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    // Check existing run
    let run = await PayrollRunModel.findOne({ companyId, periodId });
    if (run && (run.status === 'APPROVED' || run.status === 'ISSUED')) {
      res.status(409).json({
        success: false,
        error: {
          code: 'RUN_ALREADY_COMMITTED',
          message: 'Cannot recalculate a payroll run that is already approved or issued',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const employees = await EmployeeProfileModel.find({
      companyId,
      employmentStatus: { $in: ['ACTIVE', 'PROBATION'] },
    });

    let totalGrossCents = 0;
    let totalDeductionsCents = 0;
    let totalNetCents = 0;

    if (!run) {
      run = await PayrollRunModel.create({
        companyId,
        periodId,
        status: 'DRAFT',
        initiatedByUserId: req.user!._id,
        currency: req.activeCompany!.currency,
      });
    } else {
      await PayslipModel.deleteMany({ payrollRunId: run._id });
    }

    // Calculate payslip for each employee
    for (const emp of employees) {
      const attendanceDays = await AttendanceRecordModel.countDocuments({
        companyId,
        userId: emp.userId,
        status: 'PRESENT',
        date: {
          $gte: period.startDate.toISOString().slice(0, 10),
          $lte: period.endDate.toISOString().slice(0, 10),
        },
      });

      const baseSalaryCents = emp.salaryStructure?.baseSalaryCents || 0;
      const allowanceCents = emp.salaryStructure?.allowanceCents || 0;
      const grossSalaryCents = baseSalaryCents + allowanceCents;
      const deductionsCents = Math.round(grossSalaryCents * 0.1); // Standard 10% tax/deductions
      const netSalaryCents = grossSalaryCents - deductionsCents;

      totalGrossCents += grossSalaryCents;
      totalDeductionsCents += deductionsCents;
      totalNetCents += netSalaryCents;

      await PayslipModel.create({
        companyId,
        payrollRunId: run._id,
        userId: emp.userId,
        employeeProfileId: emp._id,
        grossSalaryCents,
        deductionsCents,
        netSalaryCents,
        currency: req.activeCompany!.currency,
        status: 'DRAFT',
        immutableSnapshot: {
          daysWorked: attendanceDays,
          baseCents: baseSalaryCents,
          allowancesCents: allowanceCents,
          taxCents: deductionsCents,
          calculatedAt: new Date(),
        },
      });
    }

    run.totalGrossCents = totalGrossCents;
    run.totalDeductionsCents = totalDeductionsCents;
    run.totalNetCents = totalNetCents;
    run.version += 1;
    await run.save();

    await logAuditEvent(req, 'EXECUTE_PAYROLL_RUN', 'PayrollRun', run._id, {
      totalNetCents,
      periodName: period.name,
    });

    res.status(201).json({
      success: true,
      data: run,
      message: 'Draft payroll run calculated successfully',
    });
  } catch (error) {
    next(error);
  }
}

export async function listRuns(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const runs = await PayrollRunModel.find({
      companyId: req.activeCompany!._id,
    })
      .populate('periodId')
      .populate('initiatedByUserId', 'fullName email')
      .populate('approvedByUserId', 'fullName email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: runs });
  } catch (error) {
    next(error);
  }
}

export async function listRunPayslips(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const runId = req.params.id;
    const payslips = await PayslipModel.find({
      companyId: req.activeCompany!._id,
      payrollRunId: runId,
    }).populate('userId', 'fullName email');

    res.status(200).json({ success: true, data: payslips });
  } catch (error) {
    next(error);
  }
}

export async function submitRunForReview(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const runId = req.params.id;
    const run = await PayrollRunModel.findOneAndUpdate(
      { _id: runId, companyId: req.activeCompany!._id, status: 'DRAFT' },
      { $set: { status: 'SUBMITTED_FOR_REVIEW' } },
      { new: true }
    );

    if (!run) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Draft payroll run not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'SUBMIT_PAYROLL_FOR_REVIEW', 'PayrollRun', run._id);

    res.status(200).json({ success: true, data: run });
  } catch (error) {
    next(error);
  }
}
