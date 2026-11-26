import { MAX_PROFILE_IMAGE_BYTES, PROFILE_IMAGE_BUCKET } from './profileHelpers'
import { supabase } from './supabase'

function extensionForFile(file: File) {
  const fromName = file.name.split('.').pop()?.toLowerCase()
  if (fromName && ['jpg', 'jpeg', 'png', 'webp', 'gif'].includes(fromName)) {
    return fromName === 'jpeg' ? 'jpg' : fromName
  }
  if (file.type === 'image/png') return 'png'
  if (file.type === 'image/webp') return 'webp'
  if (file.type === 'image/gif') return 'gif'
  return 'jpg'
}

export async function uploadProfileImage(userId: string, file: File) {
  if (!file.type.startsWith('image/')) {
    return { ok: false as const, error: 'Please choose an image file (JPG, PNG, or WebP).' }
  }
  if (file.size > MAX_PROFILE_IMAGE_BYTES) {
    return { ok: false as const, error: 'Photo must be under 2 MB.' }
  }
  const ext = extensionForFile(file)
  const path = `${userId}/avatar.${ext}`

  const { error: uploadError } = await supabase.storage
    .from(PROFILE_IMAGE_BUCKET)
    .upload(path, file, { upsert: true, contentType: file.type })

  if (uploadError) {
    console.error('[CampusOS] profile upload', uploadError.message)
    return { ok: false as const, error: 'Could not upload photo. Try again or skip for now.' }
  }

  const { data } = supabase.storage.from(PROFILE_IMAGE_BUCKET).getPublicUrl(path)
  const publicUrl = data.publicUrl
  const cacheBusted = `${publicUrl}?t=${Date.now()}`
  return { ok: true as const, url: cacheBusted }
}

export async function removeProfileImage(userId: string) {
  const { data: list } = await supabase.storage.from(PROFILE_IMAGE_BUCKET).list(userId)
  if (list?.length) {
    const paths = list.map((o) => `${userId}/${o.name}`)
    await supabase.storage.from(PROFILE_IMAGE_BUCKET).remove(paths)
  }
}
