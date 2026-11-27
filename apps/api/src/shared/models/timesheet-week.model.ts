import { Schema, model, Document, Types } from 'mongoose';
import { TimesheetWeekStatusType } from '@techverse/contracts';

export interface ITimesheetEntry {
  _id: Types.ObjectId;
  date: string; // YYYY-MM-DD
  projectId: Types.ObjectId;
  taskId?: Types.ObjectId;
  durationMinutes: number;
  isBillable: boolean;
  description: string;
  invoiceId?: Types.ObjectId;
}

export interface ITimesheetWeek extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  userId: Types.ObjectId;
  weekStartDate: string; // YYYY-MM-DD
  status: TimesheetWeekStatusType;
  totalMinutes: number;
  approvedByUserId?: Types.ObjectId;
  entries: ITimesheetEntry[];
  createdAt: Date;
  updatedAt: Date;
}

const timesheetWeekSchema = new Schema<ITimesheetWeek>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    weekStartDate: { type: String, required: true },
    status: {
      type: String,
      enum: ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'],
      default: 'DRAFT',
    },
    totalMinutes: { type: Number, default: 0 },
    approvedByUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    entries: [
      {
        date: { type: String, required: true },
        projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
        taskId: { type: Schema.Types.ObjectId, ref: 'Task' },
        durationMinutes: { type: Number, required: true },
        isBillable: { type: Boolean, default: true },
        description: { type: String, required: true },
        invoiceId: { type: Schema.Types.ObjectId, ref: 'Invoice' },
      },
    ],
  },
  { timestamps: true }
);

timesheetWeekSchema.index({ companyId: 1, userId: 1, weekStartDate: 1 }, { unique: true });
timesheetWeekSchema.index({ companyId: 1, status: 1 });
timesheetWeekSchema.index({ companyId: 1, 'entries.invoiceId': 1 });

export const TimesheetWeekModel = model<ITimesheetWeek>('TimesheetWeek', timesheetWeekSchema);
