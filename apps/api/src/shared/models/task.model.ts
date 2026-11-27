import { Schema, model, Document, Types } from 'mongoose';
import { TaskStatusType, TaskPriorityType } from '@techverse/contracts';

export interface ITask extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  projectId: Types.ObjectId;
  milestoneId?: Types.ObjectId;
  title: string;
  description?: string;
  assignedToUserId?: Types.ObjectId;
  reporterUserId: Types.ObjectId;
  priority: TaskPriorityType;
  status: TaskStatusType;
  estimatedMinutes: number;
  loggedMinutes: number;
  createdAt: Date;
  updatedAt: Date;
}

const taskSchema = new Schema<ITask>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    projectId: { type: Schema.Types.ObjectId, ref: 'Project', required: true },
    milestoneId: { type: Schema.Types.ObjectId, ref: 'Milestone' },
    title: { type: String, required: true, trim: true },
    description: { type: String },
    assignedToUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    reporterUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
      default: 'MEDIUM',
    },
    status: {
      type: String,
      enum: ['TODO', 'IN_PROGRESS', 'IN_REVIEW', 'ACCEPTED', 'BLOCKED'],
      default: 'TODO',
    },
    estimatedMinutes: { type: Number, default: 0 },
    loggedMinutes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

taskSchema.index({ companyId: 1, projectId: 1, status: 1 });
taskSchema.index({ companyId: 1, assignedToUserId: 1, status: 1 });

export const TaskModel = model<ITask>('Task', taskSchema);
