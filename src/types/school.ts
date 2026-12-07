export type EducationCycle = 'middle_school' | 'high_school' | 'primary' | 'other';

export interface RegisteredSchoolSummary {
  id: string;
  name: string;
  wilaya: string;
}

export interface RegisteredSchool {
  id: string; // canonical schoolId e.g. "sch_16_lyc_exemple"
  name: string; // e.g. "ثانوية نموذجية"
  normalizedName: string;
  educationLevel: 'CEM' | 'Lycée' | 'Autre';
  directorate: string; // e.g. "مديرية التربية لولاية الجزائر"
  wilaya: string; // e.g. "16 - الجزائر"
  wilayaCode: string; // e.g. "16"
  commune: string; // e.g. "الجزائر الوسطى"
  address?: string;
  phone?: string;
  email?: string;
  academicYear: string; // e.g. "2026/2027"
  directorUid?: string;
  directorName?: string;
  directorEmail?: string;
  logoUrl?: string;
  stampUrl?: string;
  staffCount?: number;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'pending';
}
