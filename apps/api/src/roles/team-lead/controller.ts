import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from '../../middleware/authenticate';
import { TaskModel } from '../../shared/models/task.model';
import { TimesheetWeekModel } from '../../shared/models/timesheet-week.model';
import { logAuditEvent } from '../../middleware/audit-logger';
import { CreateTaskSchema, ReviewTimesheetDto } from '@techverse/contracts';

export async function listTeamTasks(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const tasks = await TaskModel.find({
      companyId: req.activeCompany!._id,
    })
      .populate('assignedToUserId', 'fullName email avatarUrl')
      .populate('projectId', 'name code')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, data: tasks });
  } catch (error) {
    next(error);
  }
}

export async function assignTask(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const parsed = CreateTaskSchema.parse(req.body);
    const companyId = req.activeCompany!._id;

    const task = await TaskModel.create({
      companyId,
      projectId: parsed.projectId,
      milestoneId: parsed.milestoneId,
      title: parsed.title,
      description: parsed.description,
      assignedToUserId: parsed.assignedToUserId,
      reporterUserId: req.user!._id,
      priority: parsed.priority,
      status: 'TODO',
      estimatedMinutes: parsed.estimatedMinutes,
    });

    await logAuditEvent(req, 'ASSIGN_TASK', 'Task', task._id, { title: parsed.title });

    res.status(201).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
}

export async function reviewTask(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const taskId = req.params.id;
    const { status } = req.body; // 'ACCEPTED' | 'IN_PROGRESS' (rework)

    const task = await TaskModel.findOneAndUpdate(
      { _id: taskId, companyId: req.activeCompany!._id },
      { $set: { status } },
      { new: true }
    );

    if (!task) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Task not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'REVIEW_TASK', 'Task', task._id, { status });

    res.status(200).json({ success: true, data: task });
  } catch (error) {
    next(error);
  }
}

export async function listTeamTimesheets(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const timesheets = await TimesheetWeekModel.find({
      companyId: req.activeCompany!._id,
      status: { $in: ['SUBMITTED', 'APPROVED', 'REJECTED'] },
    })
      .populate('userId', 'fullName email')
      .populate('entries.projectId', 'name code')
      .populate('entries.taskId', 'title')
      .sort({ weekStartDate: -1 });

    res.status(200).json({ success: true, data: timesheets });
  } catch (error) {
    next(error);
  }
}

export async function approveTeamTimesheet(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const timesheetId = req.params.id;
    const { status } = req.body as ReviewTimesheetDto; // 'APPROVED' | 'REJECTED'

    const timesheet = await TimesheetWeekModel.findOneAndUpdate(
      { _id: timesheetId, companyId: req.activeCompany!._id, status: 'SUBMITTED' },
      { $set: { status, approvedByUserId: req.user!._id } },
      { new: true }
    );

    if (!timesheet) {
      res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Submitted timesheet not found',
          timestamp: new Date().toISOString(),
          path: req.originalUrl,
        },
      });
      return;
    }

    await logAuditEvent(req, 'REVIEW_TIMESHEET', 'TimesheetWeek', timesheet._id, { status });

    res.status(200).json({ success: true, data: timesheet });
  } catch (error) {
    next(error);
  }
}
