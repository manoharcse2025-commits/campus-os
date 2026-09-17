import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  initialAssignments,
  initialAttendance,
  initialExams,
  initialMyResources,
  initialNotifications,
  initialProgress,
  initialSpecialSchedules,
  initialTimetable,
  libraryResources as staticLibrary,
} from '../data/mockData'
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

interface AppDataContextValue {
  timetable: TimetableClass[]
  specialSchedules: SpecialSchedule[]
  assignments: Assignment[]
  attendance: SubjectAttendance[]
  myResources: ResourceItem[]
  libraryResources: ResourceItem[]
  exams: Exam[]
  progress: SubjectProgress[]
  notifications: AppNotification[]
  addClass: (item: TimetableClass) => void
  updateClass: (id: string, patch: Partial<TimetableClass>) => void
  deleteClass: (id: string) => void
  addSpecial: (item: SpecialSchedule) => void
  updateSpecial: (id: string, patch: Partial<SpecialSchedule>) => void
  deleteSpecial: (id: string) => void
  addAssignment: (item: Assignment) => void
  updateAssignment: (id: string, patch: Partial<Assignment>) => void
  deleteAssignment: (id: string) => void
  markAssignmentComplete: (id: string) => void
  addMyResource: (item: ResourceItem) => void
  updateMyResource: (id: string, patch: Partial<ResourceItem>) => void
  deleteMyResource: (id: string) => void
  toggleTopic: (subject: string, unitId: string, topicId: string) => void
  markNotificationRead: (id: string) => void
  markAllNotificationsRead: () => void
}

const AppDataContext = createContext<AppDataContextValue | null>(null)

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [timetable, setTimetable] = useState(initialTimetable)
  const [specialSchedules, setSpecial] = useState(initialSpecialSchedules)
  const [assignments, setAssignments] = useState(initialAssignments)
  const [attendance] = useState(initialAttendance)
  const [myResources, setMyResources] = useState(initialMyResources)
  const [exams] = useState(initialExams)
  const [progress, setProgress] = useState(initialProgress)
  const [notifications, setNotifications] = useState(initialNotifications)

  const addClass = useCallback((item: TimetableClass) => {
    setTimetable((prev) => [...prev, item])
  }, [])

  const updateClass = useCallback((id: string, patch: Partial<TimetableClass>) => {
    setTimetable((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)))
  }, [])

  const deleteClass = useCallback((id: string) => {
    setTimetable((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const addSpecial = useCallback((item: SpecialSchedule) => {
    setSpecial((prev) => [...prev, item])
  }, [])

  const updateSpecial = useCallback((id: string, patch: Partial<SpecialSchedule>) => {
    setSpecial((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
  }, [])

  const deleteSpecial = useCallback((id: string) => {
    setSpecial((prev) => prev.filter((s) => s.id !== id))
  }, [])

  const addAssignment = useCallback((item: Assignment) => {
    setAssignments((prev) => [item, ...prev])
  }, [])

  const updateAssignment = useCallback((id: string, patch: Partial<Assignment>) => {
    setAssignments((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)))
  }, [])

  const deleteAssignment = useCallback((id: string) => {
    setAssignments((prev) => prev.filter((a) => a.id !== id))
  }, [])

  const markAssignmentComplete = useCallback((id: string) => {
    setAssignments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: 'completed' } : a)),
    )
  }, [])

  const addMyResource = useCallback((item: ResourceItem) => {
    setMyResources((prev) => [item, ...prev])
  }, [])

  const updateMyResource = useCallback((id: string, patch: Partial<ResourceItem>) => {
    setMyResources((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)))
  }, [])

  const deleteMyResource = useCallback((id: string) => {
    setMyResources((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const toggleTopic = useCallback((subject: string, unitId: string, topicId: string) => {
    setProgress((prev) =>
      prev.map((sp) => {
        if (sp.subject !== subject) return sp
        return {
          ...sp,
          units: sp.units.map((u) => {
            if (u.id !== unitId) return u
            return {
              ...u,
              topics: u.topics.map((t) =>
                t.id === topicId ? { ...t, completed: !t.completed } : t,
              ),
            }
          }),
        }
      }),
    )
  }, [])

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
    )
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
  }, [])

  const value = useMemo(
    () => ({
      timetable,
      specialSchedules,
      assignments,
      attendance,
      myResources,
      libraryResources: staticLibrary,
      exams,
      progress,
      notifications,
      addClass,
      updateClass,
      deleteClass,
      addSpecial,
      updateSpecial,
      deleteSpecial,
      addAssignment,
      updateAssignment,
      deleteAssignment,
      markAssignmentComplete,
      addMyResource,
      updateMyResource,
      deleteMyResource,
      toggleTopic,
      markNotificationRead,
      markAllNotificationsRead,
    }),
    [
      timetable,
      specialSchedules,
      assignments,
      attendance,
      myResources,
      exams,
      progress,
      notifications,
      addClass,
      updateClass,
      deleteClass,
      addSpecial,
      updateSpecial,
      deleteSpecial,
      addAssignment,
      updateAssignment,
      deleteAssignment,
      markAssignmentComplete,
      addMyResource,
      updateMyResource,
      deleteMyResource,
      toggleTopic,
      markNotificationRead,
      markAllNotificationsRead,
    ],
  )

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>
}

export function useAppData() {
  const ctx = useContext(AppDataContext)
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider')
  return ctx
}
