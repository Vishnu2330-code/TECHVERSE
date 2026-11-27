import { Schema, model, Document, Types } from 'mongoose';
import { RoleSlugs, RoleSlug } from '@techverse/contracts';

export interface IMembership extends Document {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  companyId: Types.ObjectId;
  role: RoleSlug;
  status: 'INVITED' | 'ACTIVE' | 'SUSPENDED' | 'DEACTIVATED';
  department?: string;
  clientOrgId?: Types.ObjectId;
  assignedProjects: Types.ObjectId[];
  assignedTeams: string[];
  createdAt: Date;
  updatedAt: Date;
}

const membershipSchema = new Schema<IMembership>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    companyId: { type: Schema.Types.ObjectId, ref: 'Company', required: true },
    role: { type: String, enum: RoleSlugs, required: true },
    status: {
      type: String,
      enum: ['INVITED', 'ACTIVE', 'SUSPENDED', 'DEACTIVATED'],
      default: 'ACTIVE',
    },
    department: { type: String },
    clientOrgId: { type: Schema.Types.ObjectId, ref: 'ClientOrganization' },
    assignedProjects: [{ type: Schema.Types.ObjectId, ref: 'Project' }],
    assignedTeams: [{ type: String }],
  },
  { timestamps: true }
);

membershipSchema.index({ companyId: 1, userId: 1, role: 1 }, { unique: true });
membershipSchema.index({ companyId: 1, role: 1 });
membershipSchema.index({ userId: 1 });

export const MembershipModel = model<IMembership>('Membership', membershipSchema);
