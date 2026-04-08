export const PROFESSOR_STATUSES = [
  'Pending',
  'Drafting',
  'Contacted',
  'Follow-Up Due',
  'Replied',
  'Rejected',
] as const;

export type ProfessorStatus = (typeof PROFESSOR_STATUSES)[number];

export interface Professor {
  id: string;
  name: string;
  title: string;
  school: string;
  email: string;
  country: string;
  researchArea: string;
  applicationSeason: string;
  status: ProfessorStatus;
  tags: string[];
  notes: string;
  followUpDate: string;
  lastContactDate: string;
  createdAt: number;
  updatedAt: number;
  deletedAt?: number;
}

export interface ProfessorDraft {
  name: string;
  title: string;
  school: string;
  email: string;
  country: string;
  researchArea: string;
  applicationSeason: string;
  status: ProfessorStatus;
  tags: string[];
  notes: string;
  followUpDate: string;
  lastContactDate: string;
}

export interface ProfessorFilters {
  includeDeleted?: boolean;
  query?: string;
}
