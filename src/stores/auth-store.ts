import { create } from 'zustand'

export type DemoUser = {
  name: string
  email: string
  role: string
  avatarUrl?: string | null
}

type RefreshSession = {
  refreshToken: string
  user: DemoUser
  absoluteExpiresAt: number
  lastActivityAt: number
}

type AuthState = {
  auth: {
    user: DemoUser | null
    accessToken: string | null
    accessExpiresAt: number | null
    lastActivityAt: number | null
    signIn: (email: string, password: string) => Promise<void>
    signOut: () => void
    updateDisplayName: (name: string) => void
    updateAvatar: (avatarUrl: string | null) => void
    changePassword: (
      currentPassword: string,
      newPassword: string
    ) => Promise<void>
    refreshAccessToken: () => boolean
    touchActivity: (at?: number) => void
    reset: () => void
  }
}

const REFRESH_SESSION_KEY = 'flocash-demo.refresh-session'
const PASSWORD_HASH_KEY = 'flocash-demo.mock-password-hash'
const DISPLAY_NAME_OVERRIDES_KEY = 'flocash-demo.display-name-overrides'
const AVATAR_OVERRIDES_KEY = 'flocash-demo.profile-avatars'
const DEFAULT_DEMO_PASSWORD = 'demo'
const ACCESS_TTL_MS = 30 * 60 * 1000
const REFRESH_TTL_MS = 8 * 60 * 60 * 1000
const ABSOLUTE_SESSION_TTL_MS = 8 * 60 * 60 * 1000
const IDLE_TIMEOUT_MS = 15 * 60 * 1000
const REFRESH_LEEWAY_MS = 2 * 60 * 1000

function roleForEmail(email: string) {
  const normalized = email.toLowerCase()
  if (normalized.includes('admin')) return 'Administrator'
  if (normalized.includes('merchant')) return 'Merchant'
  if (normalized.startsWith('product.owner')) return 'Product Approver'
  return 'QA User'
}

function readDisplayNameOverrides() {
  try {
    const raw = window.sessionStorage.getItem(DISPLAY_NAME_OVERRIDES_KEY)
    return raw ? (JSON.parse(raw) as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function writeDisplayNameOverride(email: string, name: string) {
  const overrides = readDisplayNameOverrides()
  overrides[email.toLowerCase()] = name
  window.sessionStorage.setItem(
    DISPLAY_NAME_OVERRIDES_KEY,
    JSON.stringify(overrides)
  )
}

function readAvatarOverrides() {
  try {
    const raw = window.localStorage.getItem(AVATAR_OVERRIDES_KEY)
    return raw ? (JSON.parse(raw) as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function readAvatarForEmail(email: string) {
  return readAvatarOverrides()[email.toLowerCase()] ?? null
}

function writeAvatarOverride(email: string, avatarUrl: string | null) {
  const overrides = readAvatarOverrides()
  if (avatarUrl) {
    overrides[email.toLowerCase()] = avatarUrl
  } else {
    delete overrides[email.toLowerCase()]
  }
  try {
    window.localStorage.setItem(AVATAR_OVERRIDES_KEY, JSON.stringify(overrides))
  } catch {
    throw new Error('The image is too large to save in this browser.')
  }
}

function nameForEmail(email: string) {
  const override = readDisplayNameOverrides()[email.toLowerCase()]
  if (override) return override
  if (email.toLowerCase() === 'qa.user@flocash.local') return 'QA User'
  if (email.toLowerCase() === 'qa.admin@flocash.local') return 'QA Admin'
  const localPart = email.split('@')[0] || 'QA User'
  return localPart
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

function randomToken() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

async function digestPassword(password: string) {
  const bytes = new TextEncoder().encode(password)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

async function passwordMatches(password: string) {
  const storedHash = window.sessionStorage.getItem(PASSWORD_HASH_KEY)
  if (!storedHash) return password === DEFAULT_DEMO_PASSWORD
  return (await digestPassword(password)) === storedHash
}

function readSession(now = Date.now()): RefreshSession | null {
  try {
    const raw = window.sessionStorage.getItem(REFRESH_SESSION_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as RefreshSession
    if (
      !session.refreshToken ||
      !session.user?.email ||
      now >= session.absoluteExpiresAt ||
      now - session.lastActivityAt >= IDLE_TIMEOUT_MS
    ) {
      window.sessionStorage.removeItem(REFRESH_SESSION_KEY)
      return null
    }
    return {
      ...session,
      user: {
        ...session.user,
        avatarUrl: readAvatarForEmail(session.user.email),
      },
    }
  } catch {
    window.sessionStorage.removeItem(REFRESH_SESSION_KEY)
    return null
  }
}

function writeSession(session: RefreshSession | null) {
  if (session) {
    window.sessionStorage.setItem(REFRESH_SESSION_KEY, JSON.stringify(session))
  } else {
    window.sessionStorage.removeItem(REFRESH_SESSION_KEY)
  }
}

function initialAccessState() {
  const session = readSession()
  const now = Date.now()
  return {
    user: session?.user ?? null,
    accessToken: session ? randomToken() : null,
    accessExpiresAt: session ? now + ACCESS_TTL_MS : null,
    lastActivityAt: session?.lastActivityAt ?? null,
  }
}

const initial = initialAccessState()

export const useAuthStore = create<AuthState>()((set, get) => ({
  auth: {
    ...initial,
    signIn: async (email, password) => {
      if (!email.trim() || !password.trim()) {
        throw new Error('Email and password are required.')
      }
      if (!(await passwordMatches(password))) {
        throw new Error(
          window.sessionStorage.getItem(PASSWORD_HASH_KEY)
            ? 'Incorrect password for this demo session.'
            : 'Use the demo password: demo'
        )
      }
      await new Promise((resolve) => setTimeout(resolve, 550))

      const now = Date.now()
      const user: DemoUser = {
        name: nameForEmail(email.trim()),
        email: email.trim().toLowerCase(),
        role: roleForEmail(email),
        avatarUrl: readAvatarForEmail(email),
      }
      const session: RefreshSession = {
        refreshToken: randomToken(),
        user,
        absoluteExpiresAt: now + ABSOLUTE_SESSION_TTL_MS,
        lastActivityAt: now,
      }
      writeSession(session)
      set({
        auth: {
          ...get().auth,
          user,
          accessToken: randomToken(),
          accessExpiresAt: now + ACCESS_TTL_MS,
          lastActivityAt: now,
        },
      })
    },
    signOut: () => {
      writeSession(null)
      set({
        auth: {
          ...get().auth,
          user: null,
          accessToken: null,
          accessExpiresAt: null,
          lastActivityAt: null,
        },
      })
    },
    updateDisplayName: (name) => {
      const normalizedName = name.trim().replace(/\s+/g, ' ')
      if (normalizedName.length < 2) {
        throw new Error('Display name must be at least 2 characters.')
      }
      if (normalizedName.length > 60) {
        throw new Error('Display name must be 60 characters or fewer.')
      }
      const current = get().auth
      const session = readSession()
      if (!current.user || !session) {
        throw new Error('Your session has expired. Please sign in again.')
      }
      const user: DemoUser = { ...current.user, name: normalizedName }
      writeDisplayNameOverride(user.email, normalizedName)
      writeSession({ ...session, user })
      set({ auth: { ...current, user } })
    },
    updateAvatar: (avatarUrl) => {
      const current = get().auth
      const session = readSession()
      if (!current.user || !session) {
        throw new Error('Your session has expired. Please sign in again.')
      }
      const user: DemoUser = {
        ...current.user,
        avatarUrl: avatarUrl?.trim() || null,
      }
      writeAvatarOverride(user.email, user.avatarUrl ?? null)
      writeSession({ ...session, user })
      set({ auth: { ...current, user } })
    },
    changePassword: async (currentPassword, newPassword) => {
      if (!get().auth.user) {
        throw new Error('You must be signed in to change the password.')
      }
      if (!(await passwordMatches(currentPassword))) {
        throw new Error('Current password is incorrect.')
      }
      if (newPassword.length < 8) {
        throw new Error('New password must be at least 8 characters.')
      }
      if (newPassword === currentPassword) {
        throw new Error('New password must be different from the current password.')
      }
      window.sessionStorage.setItem(
        PASSWORD_HASH_KEY,
        await digestPassword(newPassword)
      )
    },
    refreshAccessToken: () => {
      const session = readSession()
      if (!session) {
        get().auth.signOut()
        return false
      }
      const now = Date.now()
      set({
        auth: {
          ...get().auth,
          user: session.user,
          accessToken: randomToken(),
          accessExpiresAt: now + ACCESS_TTL_MS,
        },
      })
      return true
    },
    touchActivity: (at = Date.now()) => {
      const current = get().auth
      if (!current.user) return
      const session = readSession(at)
      if (!session) {
        get().auth.signOut()
        return
      }
      session.lastActivityAt = at
      writeSession(session)
      set({ auth: { ...current, lastActivityAt: at } })
    },
    reset: () => get().auth.signOut(),
  },
}))

export const authTiming = {
  accessTtlMs: ACCESS_TTL_MS,
  refreshTtlMs: REFRESH_TTL_MS,
  absoluteSessionTtlMs: ABSOLUTE_SESSION_TTL_MS,
  idleTimeoutMs: IDLE_TIMEOUT_MS,
  refreshLeewayMs: REFRESH_LEEWAY_MS,
}

export function hasValidRefreshSession(now = Date.now()) {
  return readSession(now) !== null
}
