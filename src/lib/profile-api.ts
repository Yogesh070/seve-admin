import { getSession } from '@/lib/account-api'

export type DayHours = { open: string; close: string; closed: boolean }

export type SalonProfile = {
  name: string
  address: string
  email: string
  phone: string
  about: string
  coverPhoto: string | null
  hours: Record<'weekdays' | 'saturday' | 'sunday', DayHours>
  status: 'draft' | 'published'
}

const STORAGE_KEY = 'salon-profile-mock'
const PUBLISHED_KEY = 'salon-profile-published'

const defaultProfile: SalonProfile = {
  name: 'Studio & Strand',
  address: '24 Curtain Road, Shoreditch, London EC2A 3NG',
  email: 'hello@studioandstrand.co.uk',
  phone: '020 7946 0958',
  about:
    'An independent Shoreditch salon for thoughtful cuts, colour and styling. A warm welcome and great hair, every visit.',
  coverPhoto: null,
  hours: {
    weekdays: { open: '09:00', close: '19:00', closed: false },
    saturday: { open: '09:00', close: '18:00', closed: false },
    sunday: { open: '09:00', close: '18:00', closed: true },
  },
  status: 'published',
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))

function workingKey(email?: string | null) {
  const id = email?.trim().toLowerCase()
  return id ? `${STORAGE_KEY}:${id}` : STORAGE_KEY
}

function isDayHours(value: unknown): value is DayHours {
  if (!value || typeof value !== 'object') return false
  const day = value as DayHours
  return (
    typeof day.open === 'string' &&
    typeof day.close === 'string' &&
    typeof day.closed === 'boolean'
  )
}

function isProfile(value: unknown): value is SalonProfile {
  if (!value || typeof value !== 'object') return false
  const profile = value as Record<string, unknown>
  const hours =
    profile.hours && typeof profile.hours === 'object'
      ? (profile.hours as Record<string, unknown>)
      : null
  return (
    typeof profile.name === 'string' &&
    typeof profile.address === 'string' &&
    typeof profile.email === 'string' &&
    typeof profile.phone === 'string' &&
    typeof profile.about === 'string' &&
    (profile.coverPhoto === null || typeof profile.coverPhoto === 'string') &&
    (profile.status === 'draft' || profile.status === 'published') &&
    !!hours &&
    isDayHours(hours.weekdays) &&
    isDayHours(hours.saturday) &&
    isDayHours(hours.sunday)
  )
}

function readKey(key: string): SalonProfile | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as unknown
    return isProfile(parsed) ? parsed : null
  } catch {
    return null
  }
}

function writeKey(key: string, data: SalonProfile) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {
    throw new Error('Could not store profile (image may be too large)')
  }
}

function currentEmail() {
  return getSession()?.email
}

// Admin: the working copy for the signed-in salon (draft or published)
export async function getProfile(): Promise<SalonProfile> {
  await wait(800)
  const session = getSession()
  const stored = readKey(workingKey(session?.email))
  if (stored) return stored

  const base = structuredClone(defaultProfile)
  if (session?.salonName) base.name = session.salonName
  if (session?.email) base.email = session.email
  if (session) base.status = 'draft'
  return base
}

export function createDraftProfile(input: {
  email: string
  salonName: string
}) {
  const key = workingKey(input.email)
  const existing = readKey(key)
  if (existing) return existing

  const next: SalonProfile = {
    ...structuredClone(defaultProfile),
    name: input.salonName.trim() || defaultProfile.name,
    email: input.email.trim() || defaultProfile.email,
    status: 'draft',
  }
  writeKey(key, next)
  return next
}

// Admin: save changes as a draft. The live customer page stays on the last publish.
export async function saveProfile(data: SalonProfile): Promise<SalonProfile> {
  await wait(800)
  const next: SalonProfile = { ...data, status: 'draft' }
  writeKey(workingKey(currentEmail()), next)
  return next
}

// Admin: make this profile live for customers
export async function publishProfile(
  data: SalonProfile,
): Promise<SalonProfile> {
  await wait(600)
  const next: SalonProfile = { ...data, status: 'published' }
  writeKey(workingKey(currentEmail()), next)
  writeKey(PUBLISHED_KEY, next)
  return next
}

// Customers: the last published version, or the starter salon before anyone publishes
export async function getPublishedProfile(): Promise<SalonProfile | null> {
  await wait(400)
  return readKey(PUBLISHED_KEY) ?? structuredClone(defaultProfile)
}

// Handy for testing: call resetProfile() to start over
export function resetProfile() {
  try {
    const keys: string[] = []
    for (let index = 0; index < localStorage.length; index += 1) {
      const key = localStorage.key(index)
      if (key?.startsWith('salon-profile')) keys.push(key)
    }
    for (const key of keys) localStorage.removeItem(key)
  } catch {
    // ignore
  }
}
