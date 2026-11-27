import { JobOpeningStatusType, JobApplicationStatusType } from '../enums';

export interface JobOpeningDto {
  id: string;
  companyId: string;
  title: string;
  department: string;
  employmentType: string;
  status: JobOpeningStatusType;
  requirements: string[];
  minExperienceYears: number;
  salaryRange: {
    minCents: number;
    maxCents: number;
    currency: string;
  };
  createdAt: string;
}

export interface CreateJobOpeningDto {
  title: string;
  department: string;
  employmentType: string;
  requirements: string[];
  minExperienceYears: number;
  salaryMinCents: number;
  salaryMaxCents: number;
  currency: string;
}

export interface JobApplicationDto {
  id: string;
  companyId: string;
  jobOpeningId: string;
  jobTitle: string;
  candidateUserId: string;
  candidateName: string;
  candidateEmail: string;
  status: JobApplicationStatusType;
  resumeUrl?: string;
  stageNotes?: string;
  offerDetails?: {
    salaryCents: number;
    currency: string;
    startDate: string;
  };
  createdAt: string;
}

export interface ScheduleInterviewDto {
  applicationId: string;
  scheduledAt: string;
  interviewerUserId: string;
  meetingLink: string;
  roundName: string;
}

export interface PrepareOfferDto {
  applicationId: string;
  salaryCents: number;
  currency: string;
  startDate: string;
  expiryDate: string;
  notes?: string;
}
