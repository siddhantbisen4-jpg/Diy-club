export type StudentDomain = 'tech' | 'creative' | 'eco' | 'events';
export type AvatarGender = 'male' | 'female';
export interface StudentProfile {
  id: string;
  memberId: string;
  email: string;
  fullName: string;
  phone: string;
  college: string;
  branch: string;
  academicYear: string;
  domain: StudentDomain;
  gender: AvatarGender;
  bio: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentSignupInput {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  college: string;
  branch: string;
  academicYear: string;
  domain?: string;
  gender: AvatarGender;
}

export interface StudentProfileUpdateInput {
  fullName: string;
  phone: string;
  college: string;
  branch: string;
  academicYear: string;
  domain: StudentDomain;
  bio: string;
}

export const STUDENT_DOMAIN_LABELS: Record<StudentDomain, string> = {
  tech: 'Technical',
  creative: 'Creative',
  eco: 'Eco-Sustainability',
  events: 'Events',
};

export const ACADEMIC_YEAR_OPTIONS = [
  'First Year',
  'Second Year',
  'Third Year',
  'Final Year',
] as const;

export function getStudentInitials(fullName: string, email: string): string {
  const source = (fullName || email || 'S').trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
