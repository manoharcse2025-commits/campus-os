import type { Session, User } from '@supabase/supabase-js'
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  computeProfileComplete,
  nationalNumberFromE164,
  profileRowToStudentProfile,
  subjectRowsToStudentSubjects,
} from '../lib/profileHelpers'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { removeProfileImage, uploadProfileImage } from '../lib/storage'
import {
  mapAuthError,
  normalizeEmail,
  toE164Phone,
  validatePassword,
} from '../lib/validation'
import type { ProfileRow, SubjectRow } from '../types/database'
import type { AuthUser, StudentProfile, StudentSubject } from '../types'

interface RegisterInput {
  fullName: string
  email: string
  mobile: string
  countryCode: string
  password: string
}

interface AuthContextValue {
  user: AuthUser | null
  profile: StudentProfile | null
  isAuthenticated: boolean
  authReady: boolean
  isFullyVerified: boolean
  profileLoadError: string | null
  refreshProfile: () => Promise<void>
  register: (
    data: RegisterInput,
  ) => Promise<{ ok: boolean; error?: string; needsEmailConfirmation?: boolean }>
  login: (
    email: string,
    password: string,
  ) => Promise<{ ok: boolean; error?: string; nextPath?: string }>
  logout: () => Promise<void>
  resendEmailVerification: () => Promise<{ ok: boolean; error?: string }>
  saveProfile: (
    profile: StudentProfile,
    options?: { photoFile?: File | null; removePhoto?: boolean },
  ) => Promise<{ ok: boolean; error?: string }>
  updateProfile: (
    partial: Partial<StudentProfile>,
    options?: { photoFile?: File | null; removePhoto?: boolean },
  ) => Promise<{ ok: boolean; error?: string }>
  changePassword: (
    current: string,
    next: string,
  ) => Promise<{ ok: boolean; error?: string }>
}

const AuthContext = createContext<AuthContextValue | null>(null)

function userFromSupabase(u: User, phoneE164: string): AuthUser {
  const meta = u.user_metadata as { full_name?: string; phone?: string }
  return {
    id: u.id,
    email: u.email ?? '',
    fullName: meta.full_name ?? u.email?.split('@')[0] ?? 'Student',
    mobile: nationalNumberFromE164(phoneE164),
    phoneE164,
    emailVerified: Boolean(u.email_confirmed_at),
  }
}

async function fetchProfileBundle(userId: string) {
  const [profileRes, subjectsRes] = await Promise.all([
    supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('subjects').select('*').eq('user_id', userId).order('created_at'),
  ])

  if (profileRes.error) {
    console.error('[CampusOS] load profile', profileRes.error.message)
    return {
      profile: null as StudentProfile | null,
      row: null as ProfileRow | null,
      error: mapAuthError(profileRes.error.message),
    }
  }

  if (!profileRes.data) {
    return { profile: null, row: null, error: null as string | null }
  }

  let subjectsWarning: string | null = null
  if (subjectsRes.error) {
    console.error('[CampusOS] load subjects', subjectsRes.error.message)
    subjectsWarning = 'Some subject data could not be loaded. Try refreshing.'
  }

  const subjects = subjectRowsToStudentSubjects((subjectsRes.data ?? []) as SubjectRow[])
  const profile = profileRowToStudentProfile(profileRes.data as ProfileRow, subjects)
  return { profile, row: profileRes.data as ProfileRow, error: subjectsWarning }
}

async function ensureProfileRow(
  userId: string,
  fullName: string,
  email: string,
  phoneE164: string,
) {
  const { data: existing } = await supabase
    .from('profiles')
    .select('id')
    .eq('user_id', userId)
    .maybeSingle()

  if (existing) return { ok: true as const }

  const { error } = await supabase.from('profiles').insert({
    user_id: userId,
    full_name: fullName,
    email,
    phone: phoneE164,
  })

  if (error) {
    if (error.code === '23505' && error.message.includes('phone')) {
      return { ok: false as const, error: 'This phone number is already registered.' }
    }
    console.error('[CampusOS] create profile', error.message)
    return { ok: false as const, error: mapAuthError(error.message) }
  }
  return { ok: true as const }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [user, setUser] = useState<AuthUser | null>(null)
  const [profile, setProfile] = useState<StudentProfile | null>(null)
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null)
  const [authReady, setAuthReady] = useState(false)

  const applySession = useCallback(async (next: Session | null) => {
    setSession(next)
    if (!next?.user) {
      setUser(null)
      setProfile(null)
      setProfileLoadError(null)
      return
    }

    const meta = next.user.user_metadata as { full_name?: string; phone?: string }
    const phoneFromMeta = meta.phone ?? ''
    let phoneE164 = phoneFromMeta
    if (!phoneE164) {
      const { data } = await supabase
        .from('profiles')
        .select('phone')
        .eq('user_id', next.user.id)
        .maybeSingle()
      phoneE164 = data?.phone ?? ''
    }

    setUser(userFromSupabase(next.user, phoneE164))

    let bundle = await fetchProfileBundle(next.user.id)
    if (!bundle.profile) {
      const metaPhone = meta.phone ?? phoneE164
      if (metaPhone && next.user.email) {
        await ensureProfileRow(
          next.user.id,
          meta.full_name ?? '',
          normalizeEmail(next.user.email),
          metaPhone,
        )
        bundle = await fetchProfileBundle(next.user.id)
      }
    }
    setProfile(bundle.profile)
    setProfileLoadError(bundle.error)
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthReady(true)
      return
    }

    let mounted = true
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      void applySession(data.session).finally(() => {
        if (mounted) setAuthReady(true)
      })
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      void applySession(nextSession)
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [applySession])

  const refreshProfile = useCallback(async () => {
    if (!session?.user) return
    const bundle = await fetchProfileBundle(session.user.id)
    setProfile(bundle.profile)
    setProfileLoadError(bundle.error)
  }, [session?.user])

  const register = useCallback(async (data: RegisterInput) => {
    if (!isSupabaseConfigured) {
      return { ok: false, error: 'Supabase is not configured. Add environment variables and restart.' }
    }

    const email = normalizeEmail(data.email)
    const phoneE164 = toE164Phone(data.countryCode, data.mobile)
    if (!phoneE164) {
      return { ok: false, error: 'Enter a valid 10-digit mobile number.' }
    }

    const pw = validatePassword(data.password)
    if (!pw.ok) {
      return { ok: false, error: `Password must include: ${pw.errors.join(', ')}.` }
    }

    const { data: phoneTaken, error: phoneCheckError } = await supabase.rpc('is_phone_registered', {
      p_phone: phoneE164,
    })

    if (phoneCheckError) {
      console.error('[CampusOS] phone check', phoneCheckError.message)
      return {
        ok: false,
        error:
          'Could not validate phone number. Ensure database migrations are applied (see SETUP.md).',
      }
    }
    if (phoneTaken) {
      return { ok: false, error: 'This phone number is already registered.' }
    }

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email,
      password: data.password,
      options: {
        data: {
          full_name: data.fullName.trim(),
          phone: phoneE164,
        },
        emailRedirectTo: `${window.location.origin}/verify`,
      },
    })

    if (signUpError) {
      return { ok: false, error: mapAuthError(signUpError.message) }
    }

    if (signUpData.user && signUpData.user.identities?.length === 0) {
      return {
        ok: false,
        error: 'An account with this email already exists. Please log in.',
      }
    }

    const session = signUpData.session ?? (await supabase.auth.getSession()).data.session
    const uid = session?.user?.id ?? signUpData.user?.id

    if (uid && session) {
      const ensured = await ensureProfileRow(uid, data.fullName.trim(), email, phoneE164)
      if (!ensured.ok) {
        return ensured
      }
      await applySession(session)
      return { ok: true }
    }

    if (signUpData.user && !session) {
      return { ok: true, needsEmailConfirmation: true }
    }

    return { ok: true }
  }, [applySession])

  const login = useCallback(
    async (emailInput: string, password: string) => {
      if (!isSupabaseConfigured) {
        return { ok: false, error: 'Supabase is not configured. Add environment variables and restart.' }
      }

      const email = normalizeEmail(emailInput)
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })

      if (error) {
        return { ok: false, error: mapAuthError(error.message) }
      }

      await applySession(data.session)

      const u = data.user
      const emailVerified = Boolean(u?.email_confirmed_at)
      if (!emailVerified) {
        return { ok: true, nextPath: '/verify' }
      }

      const { profile: loaded } = await fetchProfileBundle(u!.id)
      if (!loaded?.profileComplete) {
        return { ok: true, nextPath: '/profile-setup' }
      }
      return { ok: true, nextPath: '/app/dashboard' }
    },
    [applySession],
  )

  const logout = useCallback(async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut()
    }
    setSession(null)
    setUser(null)
    setProfile(null)
    setProfileLoadError(null)
  }, [])

  const resendEmailVerification = useCallback(async () => {
    if (!user?.email) return { ok: false, error: 'No email on account.' }
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: user.email,
      options: { emailRedirectTo: `${window.location.origin}/verify` },
    })
    if (error) return { ok: false, error: mapAuthError(error.message) }
    return { ok: true }
  }, [user?.email])

  const persistSubjects = useCallback(async (
    userId: string,
    semester: string,
    subjects: StudentSubject[],
  ) => {
    const codes = subjects.map((s) => s.subjectCode.trim().toUpperCase())
    const dup = codes.find((c, i) => codes.indexOf(c) !== i)
    if (dup) {
      return { ok: false as const, error: `Duplicate subject code "${dup}" for this semester.` }
    }

    await supabase.from('subjects').delete().eq('user_id', userId).eq('semester', semester)

    if (subjects.length === 0) return { ok: true as const }

    const rows = subjects.map((s) => ({
      user_id: userId,
      subject_name: s.subjectName.trim(),
      subject_code: s.subjectCode.trim().toUpperCase(),
      semester,
    }))

    const { error } = await supabase.from('subjects').insert(rows)
    if (error) {
      if (error.code === '23505') {
        return { ok: false as const, error: 'A subject with this code already exists for this semester.' }
      }
      console.error('[CampusOS] save subjects', error.message)
      return { ok: false as const, error: 'Could not save subjects. Please try again.' }
    }
    return { ok: true as const }
  }, [])

  const saveProfileInternal = useCallback(
    async (
      next: StudentProfile,
      options?: { photoFile?: File | null; removePhoto?: boolean },
    ) => {
      if (!session?.user || !user) {
        return { ok: false, error: 'Not signed in.' }
      }

      let profileImageUrl = next.profileImageUrl ?? profile?.profileImageUrl

      if (options?.removePhoto) {
        await removeProfileImage(user.id)
        profileImageUrl = undefined
      } else if (options?.photoFile) {
        const uploaded = await uploadProfileImage(user.id, options.photoFile)
        if (!uploaded.ok) return uploaded
        profileImageUrl = uploaded.url
      }

      const phoneE164 = next.phoneE164 ?? user.phoneE164
      const complete = computeProfileComplete(
        {
          full_name: next.fullName,
          father_name: next.fatherName,
          college_name: next.college,
          university: next.university,
          year_of_study: next.year,
          semester: next.semester,
          branch: next.branch,
          section: next.section,
        },
        next.subjects.length,
      )

      const { error: profileError } = await supabase.from('profiles').upsert(
        {
          user_id: user.id,
          full_name: next.fullName.trim(),
          father_name: next.fatherName.trim(),
          college_name: next.college.trim(),
          university: next.university.trim(),
          year_of_study: next.year,
          semester: next.semester,
          branch: next.branch,
          section: next.section,
          email: normalizeEmail(next.email),
          phone: phoneE164,
          enrollment_number: next.enrollmentNumber?.trim() || null,
          profile_image_url: profileImageUrl ?? null,
          profile_complete: complete,
        },
        { onConflict: 'user_id' },
      )

      if (profileError) {
        console.error('[CampusOS] save profile', profileError.message)
        return { ok: false, error: mapAuthError(profileError.message) }
      }

      const subjResult = await persistSubjects(user.id, next.semester, next.subjects)
      if (!subjResult.ok) return subjResult

      await refreshProfile()
      return { ok: true }
    },
    [session?.user, user, profile, refreshProfile, persistSubjects],
  )

  const saveProfile = useCallback(
    async (
      next: StudentProfile,
      options?: { photoFile?: File | null; removePhoto?: boolean },
    ) => saveProfileInternal(next, options),
    [saveProfileInternal],
  )

  const updateProfile = useCallback(
    async (
      partial: Partial<StudentProfile>,
      options?: { photoFile?: File | null; removePhoto?: boolean },
    ) => {
      if (!profile) return { ok: false, error: 'No profile loaded.' }
      const merged: StudentProfile = {
        ...profile,
        ...partial,
        subjects: partial.subjects ?? profile.subjects,
      }
      return saveProfileInternal(merged, options)
    },
    [profile, saveProfileInternal],
  )

  const changePassword = useCallback(
    async (current: string, next: string) => {
      if (!user?.email) return { ok: false, error: 'Not signed in.' }
      const pw = validatePassword(next)
      if (!pw.ok) {
        return { ok: false, error: `New password must include: ${pw.errors.join(', ')}.` }
      }
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email,
        password: current,
      })
      if (signInError) {
        return { ok: false, error: 'Current password is incorrect.' }
      }
      const { error } = await supabase.auth.updateUser({ password: next })
      if (error) return { ok: false, error: mapAuthError(error.message) }
      return { ok: true }
    },
    [user?.email],
  )

  const isFullyVerified = Boolean(user?.emailVerified)

  const value = useMemo(
    () => ({
      user,
      profile,
      isAuthenticated: Boolean(session?.user),
      authReady,
      isFullyVerified,
      profileLoadError,
      refreshProfile,
      register,
      login,
      logout,
      resendEmailVerification,
      saveProfile,
      updateProfile,
      changePassword,
    }),
    [
      user,
      profile,
      session?.user,
      authReady,
      isFullyVerified,
      profileLoadError,
      refreshProfile,
      register,
      login,
      logout,
      resendEmailVerification,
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
