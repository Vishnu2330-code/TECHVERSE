import { Schema, model, Document, Types } from 'mongoose';
import { AttendanceStatusType } from '@techverse/contracts';

export interface IAttendanceRecord extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  userId: Types.ObjectId;
  date: string; // YYYY-MM-DD
  checkInTime?: Date;
  checkOutTime?: Date;
  totalMinutesWorked: number;
  status: AttendanceStatusType;
  isApproved: boolean;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const attendanceRecordSchema = new Schema<IAttendanceRecord>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },
    checkInTime: { type: Date },
    checkOutTime: { type: Date },
    totalMinutesWorked: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['PRESENT', 'ABSENT', 'HALF_DAY', 'HOLIDAY', 'ON_LEAVE'],
      default: 'PRESENT',
    },
    isApproved: { type: Boolean, default: true },
    notes: { type: String },
  },
  { timestamps: true }
);

attendanceRecordSchema.index({ companyId: 1, userId: 1, date: 1 }, { unique: true });
attendanceRecordSchema.index({ companyId: 1, date: 1 });

export const AttendanceRecordModel = model<IAttendanceRecord>('AttendanceRecord', attendanceRecordSchema);
