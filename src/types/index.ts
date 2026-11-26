export type Priority = 'high' | 'medium' | 'low'
export type AssignmentStatus = 'pending' | 'completed'
export type AttendanceStatus = 'good' | 'warning' | 'critical'
export type ExamType = 'End Semester' | 'Mid Semester' | 'Quiz' | 'Practical'
export type ResourceType = 'Notes' | 'PYQ' | 'Study Material' | 'Assignment Help'
export type SpecialEventType =
  | 'Workshop'
  | 'Seminar'
  | 'Event'
  | 'Holiday'
  | 'Room Change'
  | 'Class Rescheduled'
  | 'Lecture Interchanged'
export type NotificationCategory =
  | 'academic'
  | 'assignments'
  | 'attendance'
  | 'exams'
  | 'resources'

/** Authenticated session user (no password — Supabase Auth only). */
export interface AuthUser {
  id: string
  fullName: string
  email: string
  mobile: string
  phoneE164: string
  emailVerified: boolean
}

export interface StudentSubject {
  id?: string
  subjectName: string
  subjectCode: string
  semester: string
}

export interface StudentProfile {
  profileImageUrl?: string
  /** @deprecated Local preview only during upload */
  photoDataUrl?: string
  fullName: string
  fatherName: string
  college: string
  university: string
  enrollmentNumber?: string
  branch: string
  year: string
  semester: string
  section: string
  email: string
  mobile: string
  phoneE164?: string
  subjects: StudentSubject[]
  profileComplete: boolean
}

export interface TimetableClass {
  id: string
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday'
  subject: string
  startTime: string
  endTime: string
  faculty: string
  room: string
}

export interface SpecialSchedule {
  id: string
  date: string
  originalSubject?: string
  title: string
  type: SpecialEventType
  time: string
  location: string
  applyMode: 'this-date' | 'future' | 'regular'
}

export interface Assignment {
  id: string
  title: string
  subject: string
  dueDate: string
  priority: Priority
  status: AssignmentStatus
  description: string
}

export interface SubjectAttendance {
  subject: string
  attended: number
  total: number
  target: number
}

export interface ResourceItem {
  id: string
  title: string
  subject: string
  type: ResourceType
  year: string
  semester: string
  branch: string
  size: string
  uploadedAt: string
  owner: 'me' | 'library'
}

export interface Exam {
  id: string
  subject: string
  title: string
  type: ExamType
  date: string
  time: string
  venue: string
  past: boolean
}

export interface SyllabusTopic {
  id: string
  title: string
  completed: boolean
}

export interface SyllabusUnit {
  id: string
  title: string
  topics: SyllabusTopic[]
}

export interface SubjectProgress {
  subject: string
  units: SyllabusUnit[]
}

export interface AppNotification {
  id: string
  title: string
  message: string
  category: NotificationCategory
  time: string
  read: boolean
}
