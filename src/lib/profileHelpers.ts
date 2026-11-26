import type { ProfileRow, SubjectRow } from '../types/database'
import type { StudentProfile, StudentSubject } from '../types'
export function nationalNumberFromE164(phone: string) {
  const digits = phone.replace(/\D/g, '')
  if (digits.length <= 10) return digits
  return digits.slice(-10)
}

export function subjectRowsToStudentSubjects(rows: SubjectRow[]): StudentSubject[] {
  return rows.map((r) => ({
    id: r.id,
    subjectName: r.subject_name,
    subjectCode: r.subject_code,
    semester: r.semester,
  }))
}

export function profileRowToStudentProfile(
  row: ProfileRow,
  subjects: StudentSubject[],
): StudentProfile {
  return {
    fullName: row.full_name,
    fatherName: row.father_name,
    college: row.college_name,
    university: row.university,
    enrollmentNumber: row.enrollment_number ?? undefined,
    branch: row.branch,
    year: row.year_of_study,
    semester: row.semester,
    section: row.section,
    email: row.email,
    mobile: nationalNumberFromE164(row.phone),
    phoneE164: row.phone,
    profileImageUrl: row.profile_image_url ?? undefined,
    subjects,
    profileComplete: row.profile_complete,
  }
}

export function computeProfileComplete(
  fields: Pick<
    ProfileRow,
    | 'full_name'
    | 'father_name'
    | 'college_name'
    | 'university'
    | 'year_of_study'
    | 'semester'
    | 'branch'
    | 'section'
  >,
  subjectCount: number,
): boolean {
  return Boolean(
    fields.full_name?.trim() &&
      fields.father_name?.trim() &&
      fields.college_name?.trim() &&
      fields.university?.trim() &&
      fields.year_of_study?.trim() &&
      fields.semester?.trim() &&
      fields.branch?.trim() &&
      fields.section?.trim() &&
      subjectCount >= 1,
  )
}

export const PROFILE_IMAGE_BUCKET = 'profile-images'
export const MAX_PROFILE_IMAGE_BYTES = 2 * 1024 * 1024
