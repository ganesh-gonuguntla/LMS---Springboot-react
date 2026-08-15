export const initialStudents = [
  {
    id: 1,
    name: 'Ava Patel',
    attendanceLog: [
      { date: '2026-07-27', status: 'present' },
      { date: '2026-07-28', status: 'present' },
      { date: '2026-07-29', status: 'present' },
    ],
    completedRecent: true,
  },
  {
    id: 2,
    name: 'Noah Kim',
    attendanceLog: [
      { date: '2026-07-27', status: 'absent' },
      { date: '2026-07-28', status: 'late' },
      { date: '2026-07-29', status: 'present' },
    ],
    completedRecent: false,
  },
  {
    id: 3,
    name: 'Mina Chen',
    attendanceLog: [
      { date: '2026-07-27', status: 'present' },
      { date: '2026-07-28', status: 'present' },
      { date: '2026-07-29', status: 'late' },
    ],
    completedRecent: true,
  },
]

export const initialAssignments = [
  {
    id: 1,
    title: 'Algebra Revision',
    description: 'Solve the quadratic equations from chapter 4.',
    type: 'text',
    status: 'pending',
    dueDate: '2026-08-02',
  },
  {
    id: 2,
    title: 'Science Lab Report',
    description: 'Upload your findings from the photosynthesis experiment.',
    type: 'file',
    status: 'pending',
    dueDate: '2026-08-05',
  },
  {
    id: 3,
    title: 'Essay Draft',
    description: 'Submit your essay text and supporting document.',
    type: 'both',
    status: 'done',
    dueDate: '2026-07-25',
    submissionText: 'Submitted draft on climate change.',
    selectedFileName: 'essay-draft.pdf',
  },
]

export const demoTeacher = {
  id: 'teacher-1',
  name: 'Ms. Nora Green',
  email: 'teacher@greenfield.edu',
  password: 'teacher123',
  role: 'teacher',
}

export const demoStudents = [
  {
    id: 'student-1',
    name: 'Ava Patel',
    email: 'ava@greenfield.edu',
    password: 'student123',
    role: 'student',
    studentId: 1,
  },
]
