const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

export function isValidEmail(email: string) {
  return EMAIL_RE.test(normalizeEmail(email))
}

export function normalizeIndianMobile(digits: string) {
  const cleaned = digits.replace(/\D/g, '')
  if (cleaned.length === 10) return cleaned
  if (cleaned.length === 12 && cleaned.startsWith('91')) return cleaned.slice(2)
  return cleaned
}

export function toE164Phone(countryCode: string, mobileDigits: string) {
  const cc = countryCode.startsWith('+') ? countryCode : `+${countryCode}`
  const national = normalizeIndianMobile(mobileDigits)
  if (national.length !== 10) return null
  return `${cc}${national}`
}

export function formatPhoneDisplay(e164: string) {
  if (e164.startsWith('+91') && e164.length === 13) {
    return `+91 ${e164.slice(3)}`
  }
  return e164
}

export interface PasswordCheck {
  ok: boolean
  errors: string[]
}

export function validatePassword(password: string): PasswordCheck {
  const errors: string[] = []
  if (password.length < 8) errors.push('At least 8 characters')
  if (!/[A-Z]/.test(password)) errors.push('One uppercase letter')
  if (!/[a-z]/.test(password)) errors.push('One lowercase letter')
  if (!/[0-9]/.test(password)) errors.push('One number')
  if (!/[^A-Za-z0-9]/.test(password)) errors.push('One special character')
  return { ok: errors.length === 0, errors }
}

export const PASSWORD_REQUIREMENTS = [
  'At least 8 characters',
  'One uppercase letter',
  'One lowercase letter',
  'One number',
  'One special character',
] as const

export function mapAuthError(message: string): string {
  const lower = message.toLowerCase()
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'An account with this email already exists. Please log in.'
  }
  if (lower.includes('invalid login credentials')) {
    return 'Invalid email or password.'
  }
  if (lower.includes('email not confirmed')) {
    return 'Please verify your email before continuing.'
  }
  if (
    lower.includes('phone_already_registered') ||
    (lower.includes('duplicate key') && lower.includes('phone'))
  ) {
    return 'This phone number is already registered.'
  }
  if (lower.includes('token has expired') || lower.includes('otp expired')) {
    return 'This code has expired. Request a new one.'
  }
  if (lower.includes('invalid otp') || lower.includes('invalid token')) {
    return 'Incorrect verification code. Please try again.'
  }
  if (lower.includes('over_email_send_rate_limit') || lower.includes('rate limit')) {
    return 'Too many requests. Please wait a moment and try again.'
  }
  if (lower.includes('network') || lower.includes('fetch')) {
    return 'Network error. Check your connection and try again.'
  }
  if (lower.includes('jwt expired') || lower.includes('session expired')) {
    return 'Your session expired. Please sign in again.'
  }
  if (lower.includes('permission denied') || lower.includes('row-level security')) {
    return 'You do not have permission to access this data. Sign in again or contact support.'
  }
  return 'Something went wrong. Please try again.'
}
