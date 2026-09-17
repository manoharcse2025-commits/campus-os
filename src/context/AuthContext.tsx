import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { StudentProfile, UserAccount } from '../types'

const USERS_KEY = 'campusos_users'
const SESSION_KEY = 'campusos_session'
const PROFILES_KEY = 'campusos_profiles'

interface AuthContextValue {
  user: UserAccount | null
  profile: StudentProfile | null
  isAuthenticated: boolean
  register: (data: Omit<UserAccount, 'id'>) => { ok: boolean; error?: string }
  login: (
    identifier: string,
    password: string,
    remember?: boolean,
  ) => { ok: boolean; error?: string }
  logout: () => void
  saveProfile: (profile: StudentProfile) => void
  updateProfile: (partial: Partial<StudentProfile>) => void
  changePassword: (
    current: string,
    next: string,
  ) => { ok: boolean; error?: string }
}

const AuthContext = createContext<AuthContextValue | null>(null)

function loadUsers(): UserAccount[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') as UserAccount[]
  } catch {
    return []
  }
}

function saveUsers(users: UserAccount[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function loadProfiles(): Record<string, StudentProfile> {
  try {
    return JSON.parse(localStorage.getItem(PROFILES_KEY) || '{}') as Record<
      string,
      StudentProfile
    >
  } catch {
    return {}
  }
}

function saveProfiles(profiles: Record<string, StudentProfile>) {
  localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles))
}

function seedDemoIfNeeded() {
  const users = loadUsers()
  if (users.length === 0) {
    const demo: UserAccount = {
      id: 'demo-user',
      fullName: 'Manohar Yadav',
      email: 'manohar@campusos.edu',
      mobile: '9876543210',
      password: 'demo1234',
    }
    saveUsers([demo])
    const profiles = loadProfiles()
    profiles[demo.id] = {
      fullName: 'Manohar Yadav',
      fatherName: 'Rajesh Yadav',
      college: 'Alpha Institute of Technology',
      university: 'State Technical University',
      collegeCode: 'AIT-CSE-09',
      branch: 'Computer Science & Engineering',
      year: '2nd Year',
      semester: '3rd Semester',
      section: 'A',
      email: 'manohar@campusos.edu',
      mobile: '9876543210',
      subjects: [
        'Data Structures',
        'Database Management Systems',
        'Digital Logic Design',
        'Mathematics',
        'Python Programming',
      ],
      profileComplete: true,
    }
    saveProfiles(profiles)
  }
}

seedDemoIfNeeded()

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserAccount | null>(() => {
    const sessionId =
      localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY)
    if (!sessionId) return null
    return loadUsers().find((u) => u.id === sessionId) || null
  })

  const [profile, setProfile] = useState<StudentProfile | null>(() => {
    const sessionId =
      localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY)
    if (!sessionId) return null
    return loadProfiles()[sessionId] || null
  })

  const register = useCallback((data: Omit<UserAccount, 'id'>) => {
    const users = loadUsers()
    if (users.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' }
    }
    if (users.some((u) => u.mobile === data.mobile)) {
      return { ok: false, error: 'An account with this mobile number already exists.' }
    }
    const newUser: UserAccount = { ...data, id: `user-${Date.now()}` }
    users.push(newUser)
    saveUsers(users)
    localStorage.setItem(SESSION_KEY, newUser.id)
    setUser(newUser)
    setProfile(null)
    return { ok: true }
  }, [])

  const login = useCallback(
    (identifier: string, password: string, remember = true) => {
      const users = loadUsers()
      const found = users.find(
        (u) =>
          (u.email.toLowerCase() === identifier.toLowerCase() || u.mobile === identifier) &&
          u.password === password,
      )
      if (!found) {
        return { ok: false, error: 'Invalid credentials. Try the demo account or register.' }
      }
      localStorage.removeItem(SESSION_KEY)
      sessionStorage.removeItem(SESSION_KEY)
      if (remember) {
        localStorage.setItem(SESSION_KEY, found.id)
      } else {
        sessionStorage.setItem(SESSION_KEY, found.id)
      }
      setUser(found)
      setProfile(loadProfiles()[found.id] || null)
      return { ok: true }
    },
    [],
  )

  const logout = useCallback(() => {
    localStorage.removeItem(SESSION_KEY)
    sessionStorage.removeItem(SESSION_KEY)
    setUser(null)
    setProfile(null)
  }, [])

  const saveProfile = useCallback(
    (next: StudentProfile) => {
      if (!user) return
      const profiles = loadProfiles()
      profiles[user.id] = next
      saveProfiles(profiles)
      setProfile(next)
    },
    [user],
  )

  const updateProfile = useCallback(
    (partial: Partial<StudentProfile>) => {
      if (!user || !profile) return
      const next = { ...profile, ...partial }
      const profiles = loadProfiles()
      profiles[user.id] = next
      saveProfiles(profiles)
      setProfile(next)
    },
    [user, profile],
  )

  const changePassword = useCallback(
    (current: string, next: string) => {
      if (!user) return { ok: false, error: 'Not signed in.' }
      if (user.password !== current) {
        return { ok: false, error: 'Current password is incorrect.' }
      }
      if (next.length < 6) {
        return { ok: false, error: 'New password must be at least 6 characters.' }
      }
      const users = loadUsers().map((u) =>
        u.id === user.id ? { ...u, password: next } : u,
      )
      saveUsers(users)
      const updated = users.find((u) => u.id === user.id)!
      setUser(updated)
      return { ok: true }
    },
    [user],
  )

  const value = useMemo(
    () => ({
      user,
      profile,
      isAuthenticated: !!user,
      register,
      login,
      logout,
      saveProfile,
      updateProfile,
      changePassword,
    }),
    [
      user,
      profile,
      register,
      login,
      logout,
      saveProfile,
      updateProfile,
      changePassword,
    ],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
