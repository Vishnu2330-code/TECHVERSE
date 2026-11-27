import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { TaskModel } from '../../shared/models/task.model';
import { TimesheetWeekModel } from '../../shared/models/timesheet-week.model';
import { logAuditEvent } from '../../middleware/audit-logger';
import { LogTimeSchema, UpdateTaskStatusDto } from '@techverse/contracts';

export async function getMyTasks(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tasks = await TaskModel.find({
      companyId: req.activeCompany!._id,
      assignedToUserId: req.user!._id,
    })
      .populate('projectId', 'name code')
      .populate('reporterUserId', 'fullName email')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    next(error);
  }
}

export async function updateTaskStatus(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const taskId = req.params.id;
    const { status } = req.body as UpdateTaskStatusDto;

    const task = await TaskModel.findOneAndUpdate(
      {
        _id: taskId,
        companyId: req.activeCompany!._id,
        assignedToUserId: req.user!._id,
      },
      { $set: { status } },
      { new: true }
    );

    if (!task) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Assigned task not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'UPDATE_TASK_STATUS', 'Task', task._id, { status });

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
}

export async function logTime(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = LogTimeSchema.parse(req.body);
    const companyId = req.activeCompany!._id;
    const userId = req.user!._id;

    // Calculate week start date (Monday) for the entry
    const entryDate = new Date(parsed.date);
    const day = entryDate.getUTCDay();
    const diff = entryDate.getUTCDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(entryDate.setDate(diff));
    const weekStartDate = monday.toISOString().slice(0, 10);

    let timesheet = await TimesheetWeekModel.findOne({
      companyId,
      userId,
      weekStartDate,
    });

    if (!timesheet) {
      timesheet = await TimesheetWeekModel.create({
        companyId,
        userId,
        weekStartDate,
        status: 'DRAFT',
        totalMinutes: 0,
        entries: [],
      });
    }

    if (timesheet.status === 'SUBMITTED' || timesheet.status === 'APPROVED') {
      res.status(409).json({
        success: false,
        error: {
          code: 'TIMESHEET_LOCKED',
          message: 'Cannot log time to a submitted or approved week',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    timesheet.entries.push({
      date: parsed.date,
      projectId: parsed.projectId as any,
      taskId: parsed.taskId as any,
      durationMinutes: parsed.durationMinutes,
      isBillable: parsed.isBillable,
      description: parsed.description,
    } as any);

    timesheet.totalMinutes += parsed.durationMinutes;
    await timesheet.save();

    if (parsed.taskId) {
      await TaskModel.findByIdAndUpdate(parsed.taskId, {
        $inc: { loggedMinutes: parsed.durationMinutes },
      });
    }

    res.status(200).json({ success: true, data: timesheet });
  } catch (error) {
    next(error);
  }
}

export async function getMyTimesheetWeeks(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const timesheets = await TimesheetWeekModel.find({
      companyId: req.activeCompany!._id,
      userId: req.user!._id,
    })
      .populate('entries.projectId', 'name code')
      .populate('entries.taskId', 'title')
      .sort({ weekStartDate: -1 });

    res.status(200).json({ success: true, data: timesheets });
  } catch (error) {
    next(error);
  }
}

export async function submitTimesheetWeek(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { weekStartDate } = req.body;

    const timesheet = await TimesheetWeekModel.findOneAndUpdate(
      {
        companyId: req.activeCompany!._id,
        userId: req.user!._id,
        weekStartDate,
        status: { $in: ['DRAFT', 'REJECTED'] },
      },
      { $set: { status: 'SUBMITTED' } },
      { new: true }
    );

    if (!timesheet) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Draft timesheet week not found for this date',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'SUBMIT_TIMESHEET', 'TimesheetWeek', timesheet._id, {
      weekStartDate,
    });

    res.status(200).json({ success: true, data: timesheet });
  } catch (error) {
    next(error);
  }
}
