import { Schema, model, Document, Types } from 'mongoose';
import { AttendanceCorrectionStatusType } from '@techverse/contracts';

export interface IAttendanceCorrection extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  attendanceRecordId: Types.ObjectId;
  userId: Types.ObjectId;
  requestedCheckIn: Date;
  requestedCheckOut: Date;
  reason: string;
  status: AttendanceCorrectionStatusType;
  reviewedByUserId?: Types.ObjectId;
  reviewNote?: string;
  createdAt: Date;
  updatedAt: Date;
}

const attendanceCorrectionSchema = new Schema<IAttendanceCorrection>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    attendanceRecordId: { type: Schema.Types.ObjectId, ref: 'AttendanceRecord', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    requestedCheckIn: { type: Date, required: true },
    requestedCheckOut: { type: Date, required: true },
    reason: { type: String, required: true },
    status: {
      type: String,
      enum: ['PENDING', 'APPROVED', 'REJECTED'],
      default: 'PENDING',
    },
    reviewedByUserId: { type: Schema.Types.ObjectId, ref: 'User' },
    reviewNote: { type: String },
  },
  { timestamps: true }
);

attendanceCorrectionSchema.index({ companyId: 1, userId: 1, status: 1 });

export const AttendanceCorrectionModel = model<IAttendanceCorrection>(
  'AttendanceCorrection',
  attendanceCorrectionSchema
);
