import { createContext, useContext, useState, useEffect } from 'react'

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
  login: (displayName?: string, email?: string) => void
  logout: () => void
  updateProfile: (updates: Partial<UserProfile>) => void
  recordAttempt: (questionId: string, isCorrect: boolean, timeSpentSec: number) => void
}

const AuthContext = createContext<AuthState | undefined>(undefined)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const stored = localStorage.getItem('beeyoneek.user.v1')
    if (stored) {
      try {
        return JSON.parse(stored)
      } catch {
        return null
      }
    }
    return null
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Persist login events
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'beeyoneek.user.v1' || e.key === 'beeyoneek.user.profile.v1') {
        setUser(JSON.parse(localStorage.getItem('beeyoneek.user.v1') ?? 'null') as UserProfile | null)
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  useEffect(() => {
    setIsLoading(false)
  }, [])

  const login = (displayName?: string, email?: string) => {
    const uid = `user_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    const newUser: UserProfile = {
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
    localStorage.setItem('beeyoneek.user.v1', JSON.stringify(newUser))
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('beeyoneek.user.v1')
  }

  const updateProfile = (updates: Partial<UserProfile>) => {
    setUser((prev) => {
      if (!prev) return prev
      const updated = { ...prev, ...updates, lastLogin: new Date().toISOString() }
      localStorage.setItem('beeyoneek.user.v1', JSON.stringify(updated))
      return updated
    })
  }

  const recordAttempt = (questionId: string, isCorrect: boolean, timeSpentSec: number) => {
    setUser((prev) => {
      if (!prev) return prev
      const updated = {
        ...prev,
        totalQuestionsSolved: (prev.totalQuestionsSolved || 0) + (isCorrect ? 1 : 0),
        lastLogin: new Date().toISOString(),
      }
      // Update streak logic
      const today = new Date().toISOString().split('T')[0]
      const lastLoginDate = new Date(prev.lastLogin).toISOString().split('T')[0]
      const daysDiff =
        (new Date(today).getTime() - new Date(lastLoginDate).getTime()) /
        (1000 * 60 * 60 * 24)

      let newStreak = prev.streakDays
      if (daysDiff <= 1) {
        newStreak = Math.max(prev.streakDays + 1, 1)
      } else if (daysDiff > 1 && prev.streakDays > 0) {
        newStreak = 1
      }

      const subjectsPracticed = { ...prev.subjectsPracticed }
      if (updates.subject) {
        subjectsPracticed[updates.subject] = (subjectsPracticed[updates.subject] || 0) + 1
      }

      const result = {
        ...updated,
        streakDays: newStreak,
        subjectsPracticed,
      }
      localStorage.setItem('beeyoneek.user.v1', JSON.stringify(result))
      return result
    })
  }

  // Initialize on mount - check for existing user
  useEffect(() => {
    const stored = localStorage.getItem('beeyoneek.user.v1')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setUser(parsed)
      } catch {
        setUser(null)
      }
    }
    setIsLoading(false)
  }, [])

  return (
    <AuthContext.Provider value={{ user, isLoading, login, logout, updateProfile, recordAttempt }}>
      {children}
    </AuthContext.Provider>
  )
}