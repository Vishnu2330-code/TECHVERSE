import { AttendanceStatusType, AttendanceCorrectionStatusType } from '../enums';

export interface AttendanceRecordDto {
  id: string;
  companyId: string;
  userId: string;
  userName: string;
  date: string; // YYYY-MM-DD
  checkInTime?: string;
  checkOutTime?: string;
  totalMinutesWorked: number;
  status: AttendanceStatusType;
  isApproved: boolean;
}

export interface ClockInOutDto {
  location?: {
    latitude: number;
    longitude: number;
  };
  notes?: string;
}

export interface AttendanceCorrectionDto {
  id: string;
  companyId: string;
  attendanceRecordId: string;
  userId: string;
  userName: string;
  date: string;
  requestedCheckIn: string;
  requestedCheckOut: string;
  reason: string;
  status: AttendanceCorrectionStatusType;
  reviewedByUserId?: string;
  reviewNote?: string;
  createdAt: string;
}

export interface RequestAttendanceCorrectionDto {
  attendanceRecordId: string;
  requestedCheckIn: string;
  requestedCheckOut: string;
  reason: string;
}

export interface ReviewAttendanceCorrectionDto {
  status: 'APPROVED' | 'REJECTED';
  reviewNote?: string;
}
