import { Schema, model, Document, Types } from 'mongoose';
import { NotificationCategoryType } from '@techverse/contracts';

export interface INotification extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  message: string;
  category: NotificationCategoryType;
  link?: string;
  isRead: boolean;
  createdAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    category: {
      type: String,
      enum: ['PAYROLL', 'APPROVAL', 'TASK', 'SECURITY', 'SYSTEM'],
      default: 'SYSTEM',
    },
    link: { type: String },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

notificationSchema.index({ companyId: 1, userId: 1, isRead: 1 });
notificationSchema.index({ companyId: 1, createdAt: -1 });

export const NotificationModel = model<INotification>('Notification', notificationSchema);
