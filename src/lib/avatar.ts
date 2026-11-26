import type { StudentProfile } from '../types'

export function profileAvatarSrc(profile?: StudentProfile | null) {
  return profile?.profileImageUrl || profile?.photoDataUrl || null
}
