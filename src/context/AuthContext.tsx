import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import {
  initCloudSync,
  cloudSignIn,
  cloudSignUp,
  cloudSignOut,
  pushProfileToCloud,
  pushStatesToCloud,
  pullFromCloud,
  mergeStates,
  isCloudConfigured as cloudIsConfigured,
  readLocalStates,
  getSyncStatus,
  subscribeSync,
  type SyncStatus,
} from '../services/cloudSync'

type UserProfile = {
  uid: string
  displayName: string | null
  email: string | null
  photoURL: string | null
  createdAt: string
  lastLogin: string
  streakDays: number
  totalQuestionsSolved: number
  subjectsPracticed: Record<string, number>
}

type AuthState = {
  user: UserProfile | null
  isLoading: boolean
  cloudConfigured: boolean
  syncStatus: SyncStatus
  signInWithEmail: (email: string, password: string) => Promise<string | null>
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<string | null>
  login: (displayName?: string, email?: string) => void
  logout: () => Promise<void> | void
  updateProfile: (updates: Partial<UserProfile>) => void
  recordAttempt: (questionId: string, isCorrect: boolean, timeSpentSec: number, subject?: string) => void
  syncNow: () => Promise<void>
}

const AuthContext = createContext<AuthState | undefined>(undefined)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

function readStoredUser(): UserProfile | null {
  try {
    const raw = localStorage.getItem('beeyoneek.user.v1')
    return raw ? (JSON.parse(raw) as UserProfile) : null
  } catch {
    return null
  }
}

function writeStoredUser(user: UserProfile | null) {
  if (user) {
    localStorage.setItem('beeyoneek.user.v1', JSON.stringify(user))
  } else {
    localStorage.removeItem('beeyoneek.user.v1')
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(readStoredUser)
  const [isLoading, setIsLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(getSyncStatus)

  useEffect(() => subscribeSync(setSyncStatus), [])

  useEffect(() => {
    // Keep local user fresh across tabs
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'beeyoneek.user.v1') setUser(readStoredUser())
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  useEffect(() => {
    const unsub = initCloudSync()
    const t = setTimeout(() => setIsLoading(false), 300)
    return () => {
      unsub()
      clearTimeout(t)
    }
  }, [])

  const login = (displayName?: string, email?: string) => {
    const uid = `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    const existing = readStoredUser()
    const newUser: UserProfile = existing
      ? { ...existing, displayName: displayName ?? existing.displayName, lastLogin: new Date().toISOString() }
      : {
          uid,
          displayName: displayName || 'Anonymous User',
          email: email || null,
          photoURL: null,
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          streakDays: 0,
          totalQuestionsSolved: 0,
          subjectsPracticed: {},
        }
    setUser(newUser)
    writeStoredUser(newUser)
    void pushProfileToCloud(newUser as unknown as Record<string, unknown>)
  }

  const logout = () => {
    setUser(null)
    writeStoredUser(null)
    if (cloudIsConfigured) void cloudSignOut()
  }

  const signInWithEmail = async (email: string, password: string): Promise<string | null> => {
    if (!cloudIsConfigured) {
      // Local-only fallback: create a session user
      login(email.split('@')[0], email)
      return null
    }
    const err = await cloudSignIn(email, password)
    if (err) return err
    // Pull cloud profile and merge into local
    const { profile } = await pullFromCloud()
    if (profile) {
      const merged: UserProfile = {
        ...(readStoredUser() ?? {
          uid: 'pending',
          displayName: null,
          email: null,
          photoURL: null,
          createdAt: new Date().toISOString(),
          lastLogin: new Date().toISOString(),
          streakDays: 0,
          totalQuestionsSolved: 0,
          subjectsPracticed: {},
        }),
        ...(profile as Partial<UserProfile>),
        email,
        lastLogin: new Date().toISOString(),
      }
      if (!merged.uid || merged.uid === 'pending') merged.uid = `user_${Date.now()}`
      setUser(merged)
      writeStoredUser(merged)
    } else {
      login(email.split('@')[0], email)
    }
    return null
  }

  const signUpWithEmail = async (email: string, password: string, displayName: string): Promise<string | null> => {
    if (!cloudIsConfigured) {
      login(displayName, email)
      return null
    }
    const err = await cloudSignUp(email, password, displayName)
    if (err) return err
    login(displayName, email)
    return null
  }

  const updateProfile = useCallback((updates: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return prev
      const updated = { ...prev, ...updates, lastLogin: new Date().toISOString() }
      writeStoredUser(updated)
      void pushProfileToCloud(updated as unknown as Record<string, unknown>)
      return updated
    })
  }, [])

  const recordAttempt = useCallback(
    (_questionId: string, isCorrect: boolean, _timeSpentSec: number, subject?: string) => {
      setUser((prev) => {
        if (!prev) return prev
        const today = new Date().toISOString().split('T')[0]
        const lastLoginDate = new Date(prev.lastLogin).toISOString().split('T')[0]
        const daysDiff = (new Date(today).getTime() - new Date(lastLoginDate).getTime()) / (1000 * 60 * 60 * 24)

        let newStreak = prev.streakDays
        if (daysDiff <= 1) {
          newStreak = Math.max(prev.streakDays + 1, 1)
        } else if (daysDiff > 1 && prev.streakDays > 0) {
          newStreak = 1
        }

        const subjectsPracticed = { ...prev.subjectsPracticed }
        if (subject) {
          subjectsPracticed[subject] = (subjectsPracticed[subject] || 0) + 1
        }

        const updated: UserProfile = {
          ...prev,
          totalQuestionsSolved: (prev.totalQuestionsSolved || 0) + (isCorrect ? 1 : 0),
          streakDays: newStreak,
          subjectsPracticed,
          lastLogin: new Date().toISOString(),
        }
        writeStoredUser(updated)
        void pushProfileToCloud(updated as unknown as Record<string, unknown>)
        return updated
      })
    },
    [],
  )

  /** Push local question states to cloud (called by QuestionBank / Revision on changes). */
  const syncNow = useCallback(async () => {
    if (!cloudIsConfigured) return
    const local = readLocalStates()
    await pushStatesToCloud(local)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        cloudConfigured: cloudIsConfigured,
        syncStatus,
        signInWithEmail,
        signUpWithEmail,
        login,
        logout,
        updateProfile,
        recordAttempt,
        syncNow,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export { pullFromCloud, mergeStates }
