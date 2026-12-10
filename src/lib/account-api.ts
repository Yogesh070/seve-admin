export type Session = {
  token: string
  name: string
  email: string
  salonName: string
}

type StoredAccount = {
  name: string
  salonName: string
  email: string
  passwordHash: string
}

const ACCOUNTS_KEY = 'seve-accounts'
const SESSION_KEY = 'seve_session'
const WELCOME_KEY = 'seve_welcome'

function storageAvailable() {
  return typeof window !== 'undefined'
}

function readAccounts(): StoredAccount[] {
  if (!storageAvailable()) return []
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (account): account is StoredAccount =>
        !!account &&
        typeof account === 'object' &&
        typeof account.name === 'string' &&
        typeof account.salonName === 'string' &&
        typeof account.email === 'string' &&
        typeof account.passwordHash === 'string',
    )
  } catch {
    return []
  }
}

function writeAccounts(accounts: StoredAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
}

export function normalizeEmail(email: string) {
  return email.trim().toLowerCase()
}

async function hashPassword(password: string) {
  const data = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function readSessionStore(store: Storage): Session | null {
  try {
    const raw = store.getItem(SESSION_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as Record<string, unknown> | null
    if (
      !session ||
      typeof session.token !== 'string' ||
      typeof session.email !== 'string' ||
      typeof session.name !== 'string'
    ) {
      return null
    }
    return {
      token: session.token,
      email: session.email,
      name: session.name,
      salonName: typeof session.salonName === 'string' ? session.salonName : '',
    }
  } catch {
    return null
  }
}

export function getSession(): Session | null {
  if (!storageAvailable()) return null
  return readSessionStore(localStorage) ?? readSessionStore(sessionStorage)
}

function persistSession(session: Session, remember: boolean) {
  const raw = JSON.stringify(session)
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
  localStorage.removeItem('seve_token')
  const store = remember ? localStorage : sessionStorage
  store.setItem(SESSION_KEY, raw)
}

export function rememberSalonName(salonName: string) {
  const session = getSession()
  const nextName = salonName.trim()
  if (!session || !nextName || session.salonName === nextName) return
  const remember = Boolean(localStorage.getItem(SESSION_KEY))
  persistSession({ ...session, salonName: nextName }, remember)
}

export function logout() {
  if (!storageAvailable()) return
  localStorage.removeItem(SESSION_KEY)
  sessionStorage.removeItem(SESSION_KEY)
  localStorage.removeItem('seve_token')
}

export function markWelcome() {
  try {
    sessionStorage.setItem(WELCOME_KEY, '1')
  } catch {
    // The profile page still loads without the one-time note.
  }
}

export function takeWelcome() {
  try {
    if (sessionStorage.getItem(WELCOME_KEY) !== '1') return false
    sessionStorage.removeItem(WELCOME_KEY)
    return true
  } catch {
    return false
  }
}

export async function register(input: {
  name: string
  salonName: string
  email: string
  password: string
}) {
  const name = input.name.trim()
  const salonName = input.salonName.trim()
  const email = normalizeEmail(input.email)

  if (!name) throw new Error('Enter your full name.')
  if (!salonName) throw new Error('Enter your salon name.')
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error('Enter a valid work email.')
  }
  if (input.password.length < 8) {
    throw new Error('Password must be at least 8 characters.')
  }

  const accounts = readAccounts()
  if (accounts.some((account) => account.email === email)) {
    throw new Error(
      'An account with this email already exists. Log in instead.',
    )
  }

  accounts.push({
    name,
    salonName,
    email,
    passwordHash: await hashPassword(input.password),
  })
  writeAccounts(accounts)

  const session: Session = {
    token: crypto.randomUUID(),
    name,
    email,
    salonName,
  }
  persistSession(session, true)
  markWelcome()
  return session
}

export async function login(input: {
  email: string
  password: string
  remember: boolean
}) {
  const email = normalizeEmail(input.email)
  if (!email || !input.password) {
    throw new Error('Enter your work email and password.')
  }

  const account = readAccounts().find((item) => item.email === email)
  const passwordHash = await hashPassword(input.password)
  if (!account || account.passwordHash !== passwordHash) {
    throw new Error('Email or password is incorrect.')
  }

  const session: Session = {
    token: crypto.randomUUID(),
    name: account.name,
    email: account.email,
    salonName: account.salonName,
  }
  persistSession(session, input.remember)
  return session
}
