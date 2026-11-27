import { Schema, model, Document, Types } from 'mongoose';
import { OnboardingChecklistStatusType } from '@techverse/contracts';

export interface IOnboardingChecklist extends Document {
  _id: Types.ObjectId;
  companyId: Types.ObjectId;
  employeeProfileId: Types.ObjectId;
  status: OnboardingChecklistStatusType;
  tasks: Array<{
    _id: Types.ObjectId;
    title: string;
    category: 'IT' | 'HR' | 'FINANCE' | 'SECURITY';
    isCompleted: boolean;
    completedAt?: Date;
    completedByUserId?: Types.ObjectId;
  }>;
  createdAt: Date;
  updatedAt: Date;
}

const onboardingChecklistSchema = new Schema<IOnboardingChecklist>(
  {
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    employeeProfileId: { type: Schema.Types.ObjectId, ref: 'EmployeeProfile', required: true },
    status: {
      type: String,
      enum: ['PRE_ONBOARDING', 'IN_PROGRESS', 'COMPLETED'],
      default: 'PRE_ONBOARDING',
    },
    tasks: [
      {
        title: { type: String, required: true },
        category: { type: String, enum: ['IT', 'HR', 'FINANCE', 'SECURITY'], required: true },
        isCompleted: { type: Boolean, default: false },
        completedAt: { type: Date },
        completedByUserId: { type: Schema.Types.ObjectId, ref: 'User' },
      },
    ],
  },
  { timestamps: true }
);

onboardingChecklistSchema.index({ companyId: 1, employeeProfileId: 1 }, { unique: true });

export const OnboardingChecklistModel = model<IOnboardingChecklist>(
  'OnboardingChecklist',
  onboardingChecklistSchema
);
