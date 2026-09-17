import type {
  Assignment,
  AppNotification,
  Exam,
  ResourceItem,
  SpecialSchedule,
  SubjectAttendance,
  SubjectProgress,
  TimetableClass,
} from '../types'

export const SUBJECT_OPTIONS = [
  'Data Structures',
  'Database Management Systems',
  'Digital Logic Design',
  'Mathematics',
  'Python Programming',
  'Operating Systems',
  'Computer Networks',
  'Object Oriented Programming',
]

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] as const

export const initialTimetable: TimetableClass[] = [
  {
    id: 'tt1',
    day: 'Monday',
    subject: 'Data Structures',
    startTime: '10:00',
    endTime: '11:00',
    faculty: 'Prof. Sharma',
    room: 'B-204',
  },
  {
    id: 'tt2',
    day: 'Monday',
    subject: 'Mathematics',
    startTime: '11:15',
    endTime: '12:15',
    faculty: 'Dr. Mehta',
    room: 'A-101',
  },
  {
    id: 'tt3',
    day: 'Monday',
    subject: 'Digital Logic Design',
    startTime: '14:00',
    endTime: '15:00',
    faculty: 'Prof. Iyer',
    room: 'Lab-2',
  },
  {
    id: 'tt4',
    day: 'Tuesday',
    subject: 'Database Management Systems',
    startTime: '09:00',
    endTime: '10:00',
    faculty: 'Prof. Kapoor',
    room: 'C-301',
  },
  {
    id: 'tt5',
    day: 'Tuesday',
    subject: 'Python Programming',
    startTime: '10:15',
    endTime: '11:15',
    faculty: 'Ms. Rao',
    room: 'Lab-1',
  },
  {
    id: 'tt6',
    day: 'Wednesday',
    subject: 'Data Structures',
    startTime: '10:00',
    endTime: '11:00',
    faculty: 'Prof. Sharma',
    room: 'B-204',
  },
  {
    id: 'tt7',
    day: 'Wednesday',
    subject: 'Database Management Systems',
    startTime: '11:15',
    endTime: '12:15',
    faculty: 'Prof. Kapoor',
    room: 'C-301',
  },
  {
    id: 'tt8',
    day: 'Thursday',
    subject: 'Mathematics',
    startTime: '09:00',
    endTime: '10:00',
    faculty: 'Dr. Mehta',
    room: 'A-101',
  },
  {
    id: 'tt9',
    day: 'Thursday',
    subject: 'Digital Logic Design',
    startTime: '11:00',
    endTime: '12:00',
    faculty: 'Prof. Iyer',
    room: 'B-110',
  },
  {
    id: 'tt10',
    day: 'Friday',
    subject: 'Python Programming',
    startTime: '10:00',
    endTime: '12:00',
    faculty: 'Ms. Rao',
    room: 'Lab-1',
  },
  {
    id: 'tt11',
    day: 'Friday',
    subject: 'Data Structures',
    startTime: '14:00',
    endTime: '15:00',
    faculty: 'Prof. Sharma',
    room: 'B-204',
  },
]

export const initialSpecialSchedules: SpecialSchedule[] = [
  {
    id: 'sp1',
    date: '2026-09-18',
    originalSubject: 'Database Management Systems',
    title: 'AI Workshop',
    type: 'Workshop',
    time: '10:00 – 12:00',
    location: 'Hall A',
    applyMode: 'this-date',
  },
  {
    id: 'sp2',
    date: '2026-09-22',
    title: 'Guest Seminar: Cloud Careers',
    type: 'Seminar',
    time: '15:00 – 16:30',
    location: 'Auditorium',
    applyMode: 'this-date',
  },
]

export const initialAssignments: Assignment[] = [
  {
    id: 'a1',
    title: 'DBMS Assignment 3',
    subject: 'Database Management Systems',
    dueDate: '2026-09-16',
    priority: 'high',
    status: 'pending',
    description: 'Normalize the given schema to 3NF and draw ER diagrams.',
  },
  {
    id: 'a2',
    title: 'DSA Assignment 2',
    subject: 'Data Structures',
    dueDate: '2026-09-19',
    priority: 'medium',
    status: 'pending',
    description: 'Implement binary search tree insert, delete, and traversal.',
  },
  {
    id: 'a3',
    title: 'Mathematics Tutorial Sheet 4',
    subject: 'Mathematics',
    dueDate: '2026-09-20',
    priority: 'medium',
    status: 'pending',
    description: 'Solve Laplace transform problems 1–12.',
  },
  {
    id: 'a4',
    title: 'DLD Lab Report 2',
    subject: 'Digital Logic Design',
    dueDate: '2026-09-12',
    priority: 'low',
    status: 'completed',
    description: 'Submit multiplexer and demultiplexer circuit observations.',
  },
  {
    id: 'a5',
    title: 'Python Mini Project Proposal',
    subject: 'Python Programming',
    dueDate: '2026-09-10',
    priority: 'high',
    status: 'completed',
    description: 'One-page proposal for the semester mini project.',
  },
]

export const initialAttendance: SubjectAttendance[] = [
  { subject: 'Data Structures', attended: 18, total: 20, target: 75 },
  { subject: 'Database Management Systems', attended: 21, total: 25, target: 75 },
  { subject: 'Mathematics', attended: 14, total: 18, target: 75 },
  { subject: 'Digital Logic Design', attended: 15, total: 20, target: 75 },
  { subject: 'Python Programming', attended: 16, total: 18, target: 75 },
]

export const initialMyResources: ResourceItem[] = [
  {
    id: 'mr1',
    title: 'My DBMS Notes.pdf',
    subject: 'Database Management Systems',
    type: 'Notes',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '2.4 MB',
    uploadedAt: '2026-09-08',
    owner: 'me',
  },
  {
    id: 'mr2',
    title: 'DSA Important Questions.pdf',
    subject: 'Data Structures',
    type: 'PYQ',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '1.1 MB',
    uploadedAt: '2026-09-05',
    owner: 'me',
  },
  {
    id: 'mr3',
    title: '2025 PYQ.pdf',
    subject: 'Mathematics',
    type: 'PYQ',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '3.0 MB',
    uploadedAt: '2026-08-28',
    owner: 'me',
  },
  {
    id: 'mr4',
    title: 'Python Lab Cheat Sheet.pdf',
    subject: 'Python Programming',
    type: 'Study Material',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '840 KB',
    uploadedAt: '2026-09-01',
    owner: 'me',
  },
]

export const libraryResources: ResourceItem[] = [
  {
    id: 'lb1',
    title: 'DBMS Unit 1 Notes',
    subject: 'Database Management Systems',
    type: 'Notes',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '4.2 MB',
    uploadedAt: '2026-08-01',
    owner: 'library',
  },
  {
    id: 'lb2',
    title: 'DBMS Unit 2 Notes',
    subject: 'Database Management Systems',
    type: 'Notes',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '3.8 MB',
    uploadedAt: '2026-08-10',
    owner: 'library',
  },
  {
    id: 'lb3',
    title: 'DBMS 2025 PYQ',
    subject: 'Database Management Systems',
    type: 'PYQ',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '2.1 MB',
    uploadedAt: '2026-07-20',
    owner: 'library',
  },
  {
    id: 'lb4',
    title: 'DSA Important Questions',
    subject: 'Data Structures',
    type: 'PYQ',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '1.6 MB',
    uploadedAt: '2026-07-18',
    owner: 'library',
  },
  {
    id: 'lb5',
    title: 'Data Structures Unit 1–2 Notes',
    subject: 'Data Structures',
    type: 'Notes',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '5.0 MB',
    uploadedAt: '2026-08-05',
    owner: 'library',
  },
  {
    id: 'lb6',
    title: 'Mathematics Formula Sheet',
    subject: 'Mathematics',
    type: 'Study Material',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '980 KB',
    uploadedAt: '2026-08-12',
    owner: 'library',
  },
  {
    id: 'lb7',
    title: 'Digital Logic Design Notes',
    subject: 'Digital Logic Design',
    type: 'Notes',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '3.3 MB',
    uploadedAt: '2026-08-15',
    owner: 'library',
  },
  {
    id: 'lb8',
    title: 'Python Programming Lab Manual',
    subject: 'Python Programming',
    type: 'Study Material',
    year: '2nd Year',
    semester: '3rd Semester',
    branch: 'CSE',
    size: '6.1 MB',
    uploadedAt: '2026-08-02',
    owner: 'library',
  },
  {
    id: 'lb9',
    title: 'Engineering Physics Notes',
    subject: 'Physics',
    type: 'Notes',
    year: '1st Year',
    semester: '1st Semester',
    branch: 'CSE',
    size: '4.5 MB',
    uploadedAt: '2026-06-01',
    owner: 'library',
  },
  {
    id: 'lb10',
    title: 'Operating Systems PYQ 2024',
    subject: 'Operating Systems',
    type: 'PYQ',
    year: '3rd Year',
    semester: '5th Semester',
    branch: 'CSE',
    size: '2.8 MB',
    uploadedAt: '2026-07-01',
    owner: 'library',
  },
  {
    id: 'lb11',
    title: 'Computer Networks Unit Notes',
    subject: 'Computer Networks',
    type: 'Notes',
    year: '3rd Year',
    semester: '5th Semester',
    branch: 'CSE',
    size: '3.9 MB',
    uploadedAt: '2026-07-05',
    owner: 'library',
  },
  {
    id: 'lb12',
    title: 'Compiler Design PYQ Bundle',
    subject: 'Compiler Design',
    type: 'PYQ',
    year: '4th Year',
    semester: '7th Semester',
    branch: 'CSE',
    size: '4.0 MB',
    uploadedAt: '2026-06-20',
    owner: 'library',
  },
]

export const initialExams: Exam[] = [
  {
    id: 'e1',
    subject: 'Database Management Systems',
    title: 'End Semester Examination',
    type: 'End Semester',
    date: '2026-09-20',
    time: '10:00 AM',
    venue: 'Block C Hall 2',
    past: false,
  },
  {
    id: 'e2',
    subject: 'Data Structures',
    title: 'End Semester Examination',
    type: 'End Semester',
    date: '2026-09-24',
    time: '10:00 AM',
    venue: 'Block B Hall 1',
    past: false,
  },
  {
    id: 'e3',
    subject: 'Mathematics',
    title: 'End Semester Examination',
    type: 'End Semester',
    date: '2026-09-27',
    time: '02:00 PM',
    venue: 'Block A Hall 3',
    past: false,
  },
  {
    id: 'e4',
    subject: 'Digital Logic Design',
    title: 'Mid Semester Examination',
    type: 'Mid Semester',
    date: '2026-08-18',
    time: '10:00 AM',
    venue: 'Block B Hall 2',
    past: true,
  },
  {
    id: 'e5',
    subject: 'Python Programming',
    title: 'Lab Practical',
    type: 'Practical',
    date: '2026-08-22',
    time: '09:00 AM',
    venue: 'Lab-1',
    past: true,
  },
]

export const initialProgress: SubjectProgress[] = [
  {
    subject: 'Data Structures',
    units: [
      {
        id: 'dsa-u1',
        title: 'Unit 1 — Arrays & Linked Lists',
        topics: [
          { id: 'dsa-t1', title: 'Arrays and operations', completed: true },
          { id: 'dsa-t2', title: 'Singly linked lists', completed: true },
          { id: 'dsa-t3', title: 'Doubly linked lists', completed: true },
        ],
      },
      {
        id: 'dsa-u2',
        title: 'Unit 2 — Stacks & Queues',
        topics: [
          { id: 'dsa-t4', title: 'Stack applications', completed: true },
          { id: 'dsa-t5', title: 'Queue variants', completed: false },
          { id: 'dsa-t6', title: 'Priority queues', completed: false },
        ],
      },
      {
        id: 'dsa-u3',
        title: 'Unit 3 — Trees',
        topics: [
          { id: 'dsa-t7', title: 'Binary trees', completed: false },
          { id: 'dsa-t8', title: 'BST operations', completed: false },
          { id: 'dsa-t9', title: 'Tree traversals', completed: false },
        ],
      },
    ],
  },
  {
    subject: 'Database Management Systems',
    units: [
      {
        id: 'db-u1',
        title: 'Unit 1 — Introduction & ER Model',
        topics: [
          { id: 'db-t1', title: 'DBMS architecture', completed: true },
          { id: 'db-t2', title: 'ER diagrams', completed: true },
          { id: 'db-t3', title: 'Relational model', completed: true },
        ],
      },
      {
        id: 'db-u2',
        title: 'Unit 2 — SQL & Normalization',
        topics: [
          { id: 'db-t4', title: 'DDL & DML', completed: true },
          { id: 'db-t5', title: 'Joins and subqueries', completed: false },
          { id: 'db-t6', title: 'Normalization up to 3NF', completed: false },
        ],
      },
      {
        id: 'db-u3',
        title: 'Unit 3 — Transactions',
        topics: [
          { id: 'db-t7', title: 'ACID properties', completed: false },
          { id: 'db-t8', title: 'Concurrency control', completed: false },
        ],
      },
    ],
  },
  {
    subject: 'Mathematics',
    units: [
      {
        id: 'm-u1',
        title: 'Unit 1 — Differential Equations',
        topics: [
          { id: 'm-t1', title: 'First order DE', completed: true },
          { id: 'm-t2', title: 'Second order DE', completed: true },
          { id: 'm-t3', title: 'Applications', completed: true },
        ],
      },
      {
        id: 'm-u2',
        title: 'Unit 2 — Laplace Transforms',
        topics: [
          { id: 'm-t4', title: 'Standard transforms', completed: true },
          { id: 'm-t5', title: 'Inverse Laplace', completed: true },
          { id: 'm-t6', title: 'Solving DE using Laplace', completed: false },
        ],
      },
    ],
  },
  {
    subject: 'Digital Logic Design',
    units: [
      {
        id: 'dld-u1',
        title: 'Unit 1 — Number Systems',
        topics: [
          { id: 'dld-t1', title: 'Binary & hexadecimal', completed: true },
          { id: 'dld-t2', title: 'Complements', completed: true },
          { id: 'dld-t3', title: 'Boolean algebra', completed: false },
        ],
      },
      {
        id: 'dld-u2',
        title: 'Unit 2 — Combinational Circuits',
        topics: [
          { id: 'dld-t4', title: 'Adders & subtractors', completed: false },
          { id: 'dld-t5', title: 'Multiplexers', completed: false },
          { id: 'dld-t6', title: 'Decoders', completed: false },
        ],
      },
    ],
  },
  {
    subject: 'Python Programming',
    units: [
      {
        id: 'py-u1',
        title: 'Unit 1 — Python Basics',
        topics: [
          { id: 'py-t1', title: 'Data types & control flow', completed: true },
          { id: 'py-t2', title: 'Functions', completed: true },
          { id: 'py-t3', title: 'Modules', completed: true },
        ],
      },
      {
        id: 'py-u2',
        title: 'Unit 2 — OOP & Files',
        topics: [
          { id: 'py-t4', title: 'Classes and objects', completed: true },
          { id: 'py-t5', title: 'File handling', completed: false },
          { id: 'py-t6', title: 'Exception handling', completed: false },
        ],
      },
    ],
  },
]

export const initialNotifications: AppNotification[] = [
  {
    id: 'n1',
    title: 'DBMS Assignment due tomorrow',
    message: 'DBMS Assignment 3 is due on 16 September. Submit before 11:59 PM.',
    category: 'assignments',
    time: '2 hours ago',
    read: false,
  },
  {
    id: 'n2',
    title: 'Mathematics attendance below 80%',
    message: 'Your Mathematics attendance is 78%. Attend the next 2 classes to stay safe.',
    category: 'attendance',
    time: '5 hours ago',
    read: false,
  },
  {
    id: 'n3',
    title: 'DBMS exam in 5 days',
    message: 'End Semester Examination for DBMS is scheduled on 20 September at 10:00 AM.',
    category: 'exams',
    time: 'Yesterday',
    read: false,
  },
  {
    id: 'n4',
    title: 'New resource available',
    message: 'DBMS Unit 2 Notes have been added to the Common Library.',
    category: 'resources',
    time: 'Yesterday',
    read: true,
  },
  {
    id: 'n5',
    title: 'Timetable updated',
    message: 'Your Friday Python lab room has been confirmed as Lab-1.',
    category: 'academic',
    time: '2 days ago',
    read: true,
  },
  {
    id: 'n6',
    title: 'Workshop scheduled',
    message: 'AI Workshop replaces DBMS lecture on 18 September in Hall A.',
    category: 'academic',
    time: '3 days ago',
    read: true,
  },
]

export function calcPercent(attended: number, total: number) {
  if (total === 0) return 0
  return Math.round((attended / total) * 100)
}

export function attendanceStatus(percent: number, target: number): 'good' | 'warning' | 'critical' {
  if (percent >= target + 5) return 'good'
  if (percent >= target) return 'warning'
  return 'critical'
}

export function classesNeeded(attended: number, total: number, target: number) {
  if (total === 0) return 0
  const current = (attended / total) * 100
  if (current >= target) return 0
  let need = 0
  let a = attended
  let t = total
  while ((a / t) * 100 < target && need < 50) {
    need += 1
    a += 1
    t += 1
  }
  return need
}

export function subjectProgressPercent(subject: SubjectProgress) {
  const topics = subject.units.flatMap((u) => u.topics)
  if (topics.length === 0) return 0
  const done = topics.filter((t) => t.completed).length
  return Math.round((done / topics.length) * 100)
}
