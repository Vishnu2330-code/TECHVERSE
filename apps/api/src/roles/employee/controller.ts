import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { AttendanceRecordModel } from '../../shared/models/attendance-record.model';
import { AttendanceCorrectionModel } from '../../shared/models/attendance-correction.model';
import { PayslipModel } from '../../shared/models/payslip.model';
import { AssetModel } from '../../shared/models/asset.model';
import { logAuditEvent } from '../../middleware/audit-logger';
import { RequestAttendanceCorrectionSchema } from '@techverse/contracts';

export async function clockIn(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const companyId = req.activeCompany!._id;
    const userId = req.user!._id;
    const today = new Date().toISOString().slice(0, 10);

    let record = await AttendanceRecordModel.findOne({ companyId, userId, date: today });
    if (record && record.checkInTime) {
      res.status(409).json({
        success: false,
        error: {
          code: 'ALREADY_CLOCKED_IN',
          message: 'You have already clocked in for today',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    if (!record) {
      record = await AttendanceRecordModel.create({
        companyId,
        userId,
        date: today,
        checkInTime: new Date(),
        status: 'PRESENT',
        totalMinutesWorked: 0,
        isApproved: true,
      });
    } else {
      record.checkInTime = new Date();
      record.status = 'PRESENT';
      await record.save();
    }

    res.status(200).json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
}

export async function clockOut(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const companyId = req.activeCompany!._id;
    const userId = req.user!._id;
    const today = new Date().toISOString().slice(0, 10);

    const record = await AttendanceRecordModel.findOne({ companyId, userId, date: today });
    if (!record || !record.checkInTime) {
      res.status(400).json({
        success: false,
        error: {
          code: 'NO_CHECK_IN_FOUND',
          message: 'You must clock in before clocking out',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    const checkOutTime = new Date();
    const minutes = Math.round(
      (checkOutTime.getTime() - record.checkInTime.getTime()) / 60000
    );

    record.checkOutTime = checkOutTime;
    record.totalMinutesWorked = Math.max(0, minutes);
    await record.save();

    res.status(200).json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
}

export async function getMyAttendanceHistory(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const records = await AttendanceRecordModel.find({
      companyId: req.activeCompany!._id,
      userId: req.user!._id,
    }).sort({ date: -1 });

    res.status(200).json({ success: true, data: records });
  } catch (error) {
    next(error);
  }
}

export async function requestAttendanceCorrection(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = RequestAttendanceCorrectionSchema.parse(req.body);

    const correction = await AttendanceCorrectionModel.create({
      companyId: req.activeCompany!._id,
      attendanceRecordId: parsed.attendanceRecordId,
      userId: req.user!._id,
      requestedCheckIn: new Date(parsed.requestedCheckIn),
      requestedCheckOut: new Date(parsed.requestedCheckOut),
      reason: parsed.reason,
      status: 'PENDING',
    });

    await logAuditEvent(req, 'REQUEST_ATTENDANCE_CORRECTION', 'AttendanceCorrection', correction._id);

    res.status(201).json({ success: true, data: correction });
  } catch (error) {
    next(error);
  }
}

export async function getMyPayslips(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const payslips = await PayslipModel.find({
      companyId: req.activeCompany!._id,
      userId: req.user!._id,
      status: { $in: ['ISSUED', 'PAID'] },
    })
      .populate('payrollRunId')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: payslips });
  } catch (error) {
    next(error);
  }
}

export async function getMyAssets(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const assets = await AssetModel.find({
      companyId: req.activeCompany!._id,
      assignedToUserId: req.user!._id,
      status: 'ASSIGNED',
    });

    res.status(200).json({ success: true, data: assets });
  } catch (error) {
    next(error);
  }
}
