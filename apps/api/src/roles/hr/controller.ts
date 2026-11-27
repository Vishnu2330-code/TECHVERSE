import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { EmployeeProfileModel } from '../../shared/models/employee-profile.model';
import { OnboardingChecklistModel } from '../../shared/models/onboarding-checklist.model';
import { AttendanceCorrectionModel } from '../../shared/models/attendance-correction.model';
import { AttendanceRecordModel } from '../../shared/models/attendance-record.model';
import { MembershipModel } from '../../shared/models/membership.model';
import { logAuditEvent } from '../../middleware/audit-logger';
import {
  CreateEmployeeSchema,
  ReviewAttendanceCorrectionSchema,
} from '@techverse/contracts';

export async function listEmployees(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const employees = await EmployeeProfileModel.find({
      companyId: req.activeCompany!._id,
    })
      .populate('userId', 'fullName email avatarUrl')
      .populate('reportsTo', 'fullName email');

    res.status(200).json({ success: true, data: employees });
  } catch (error) {
    next(error);
  }
}

export async function createEmployee(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = CreateEmployeeSchema.parse(req.body);
    const companyId = req.activeCompany!._id;

    const profile = await EmployeeProfileModel.create({
      companyId,
      userId: parsed.userId,
      employeeCode: parsed.employeeCode,
      jobTitle: parsed.jobTitle,
      department: parsed.department,
      reportsTo: parsed.reportsToUserId ? parsed.reportsToUserId : undefined,
      joinedDate: new Date(parsed.joinedDate),
      salaryStructure: {
        baseSalaryCents: parsed.baseSalaryCents,
        allowanceCents: parsed.allowanceCents,
        deductionsCents: 0,
        currency: parsed.currency,
      },
      employmentStatus: 'PROBATION',
    });

    // Create standard onboarding tasks
    await OnboardingChecklistModel.create({
      companyId,
      employeeProfileId: profile._id,
      status: 'IN_PROGRESS',
      tasks: [
        { title: 'Sign Non-Disclosure & Employment Agreement', category: 'HR' },
        { title: 'Provision Laptop & Security Token', category: 'IT' },
        { title: 'Submit Direct Deposit Bank Account Details', category: 'FINANCE' },
        { title: 'Complete Security Awareness & Phishing Training', category: 'SECURITY' },
      ],
    });

    await logAuditEvent(req, 'CREATE_EMPLOYEE_PROFILE', 'EmployeeProfile', profile._id, {
      employeeCode: parsed.employeeCode,
    });

    res.status(201).json({ success: true, data: profile });
  } catch (error) {
    next(error);
  }
}

export async function listOnboardingChecklists(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const checklists = await OnboardingChecklistModel.find({
      companyId: req.activeCompany!._id,
    }).populate({
      path: 'employeeProfileId',
      populate: { path: 'userId', select: 'fullName email' },
    });

    res.status(200).json({ success: true, data: checklists });
  } catch (error) {
    next(error);
  }
}

export async function updateOnboardingTask(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const checklistId = req.params.id;
    const { taskId, isCompleted } = req.body;

    const checklist = await OnboardingChecklistModel.findOne({
      _id: checklistId,
      companyId: req.activeCompany!._id,
    });

    if (!checklist) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Checklist not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const task = checklist.tasks.find((t) => t._id.toString() === taskId);
    if (task) {
      task.isCompleted = isCompleted;
      task.completedAt = isCompleted ? new Date() : undefined;
      task.completedByUserId = isCompleted ? req.user!._id : undefined;
    }

    const allDone = checklist.tasks.every((t) => t.isCompleted);
    if (allDone) {
      checklist.status = 'COMPLETED';
    }

    await checklist.save();

    res.status(200).json({ success: true, data: checklist });
  } catch (error) {
    next(error);
  }
}

export async function listAttendanceCorrections(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const corrections = await AttendanceCorrectionModel.find({
      companyId: req.activeCompany!._id,
    })
      .populate('userId', 'fullName email')
      .populate('attendanceRecordId');

    res.status(200).json({ success: true, data: corrections });
  } catch (error) {
    next(error);
  }
}

export async function reviewAttendanceCorrection(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const correctionId = req.params.id;
    const { status, reviewNote } = ReviewAttendanceCorrectionSchema.parse(req.body);

    const correction = await AttendanceCorrectionModel.findOne({
      _id: correctionId,
      companyId: req.activeCompany!._id,
      status: 'PENDING',
    });

    if (!correction) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Correction request not found or already reviewed',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    correction.status = status;
    correction.reviewNote = reviewNote;
    correction.reviewedByUserId = req.user!._id;
    await correction.save();

    if (status === 'APPROVED') {
      const minutesWorked = Math.round(
        (correction.requestedCheckOut.getTime() - correction.requestedCheckIn.getTime()) / 60000
      );

      await AttendanceRecordModel.findByIdAndUpdate(correction.attendanceRecordId, {
        checkInTime: correction.requestedCheckIn,
        checkOutTime: correction.requestedCheckOut,
        totalMinutesWorked: Math.max(0, minutesWorked),
        isApproved: true,
      });
    }

    await logAuditEvent(req, 'REVIEW_ATTENDANCE_CORRECTION', 'AttendanceCorrection', correction._id, {
      status,
    });

    res.status(200).json({ success: true, data: correction });
  } catch (error) {
    next(error);
  }
}

export async function offboardEmployee(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const employeeId = req.params.id;
    const { terminationDate, reason } = req.body;

    const profile = await EmployeeProfileModel.findOneAndUpdate(
      { _id: employeeId, companyId: req.activeCompany!._id },
      { $set: { employmentStatus: 'OFFBOARDED' } },
      { new: true }
    );

    if (!profile) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Employee profile not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await MembershipModel.updateMany(
      { companyId: req.activeCompany!._id, userId: profile.userId },
      { $set: { status: 'DEACTIVATED' } }
    );

    await logAuditEvent(req, 'OFFBOARD_EMPLOYEE', 'EmployeeProfile', profile._id, {
      reason,
      terminationDate,
    });

    res.status(200).json({ success: true, data: profile, message: 'Employee successfully offboarded' });
  } catch (error) {
    next(error);
  }
}
