import { Schema, model, Document, Types } from 'mongoose';
import { JobApplicationStatusType } from '@techverse/contracts';

export interface IJobApplication extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  jobOpeningId: Types.ObjectId;
  candidateUserId: Types.ObjectId;
  status: JobApplicationStatusType;
  resumeUrl?: string;
  stageNotes?: string;
  interviews: Array<{
    scheduledAt: Date;
    interviewerUserId: Types.ObjectId;
    meetingLink: string;
    roundName: string;
    feedback?: string;
  }>;
  offerDetails?: {
    salaryCents: number;
    currency: string;
    startDate: Date;
    expiryDate: Date;
    notes?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

const jobApplicationSchema = new Schema<IJobApplication>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    jobOpeningId: { type: Schema.Types.ObjectId, ref: 'JobOpening', required: true },
    candidateUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: [
        'SUBMITTED',
        'SCREENING',
        'INTERVIEW_SCHEDULED',
        'INTERVIEW_COMPLETED',
        'OFFER_PREPARED',
        'OFFER_SENT',
        'OFFER_ACCEPTED',
        'OFFER_REJECTED',
        'HIRED',
        'REJECTED',
      ],
      default: 'SUBMITTED',
    },
    resumeUrl: { type: String },
    stageNotes: { type: String },
    interviews: [
      {
        scheduledAt: { type: Date, required: true },
        interviewerUserId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
        meetingLink: { type: String, required: true },
        roundName: { type: String, required: true },
        feedback: { type: String },
      },
    ],
    offerDetails: {
      salaryCents: { type: Number },
      currency: { type: String, default: 'USD' },
      startDate: { type: Date },
      expiryDate: { type: Date },
      notes: { type: String },
    },
  },
  { timestamps: true }
);

jobApplicationSchema.index({ companyId: 1, jobOpeningId: 1, candidateUserId: 1 });
jobApplicationSchema.index({ companyId: 1, status: 1 });
jobApplicationSchema.index({ candidateUserId: 1 });

export const JobApplicationModel = model<IJobApplication>('JobApplication', jobApplicationSchema);
