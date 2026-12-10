import { BarChart3, House, RotateCcw, Target, Trophy, User, type LucideIcon } from 'lucide-react'

export type RouteId = 'home' | 'practice' | 'insights' | 'revision' | 'rankings' | 'profile'

export interface NavItem {
  id: RouteId
  label: string
  icon: LucideIcon
  /** Roadmap step that delivers this page, and what it will contain */
  step: string
  planned: string[]
}

export const NAV: NavItem[] = [
  { id: 'home', label: 'Home', icon: House, step: '1', planned: [] },
  { id: 'practice', label: 'Practice', icon: Target, step: '2–5', planned: ['Chapter and topic PYQ library', 'Practice engine with timers and solutions'] },
  { id: 'insights', label: 'Insights', icon: BarChart3, step: '6', planned: ['Accuracy and time per question', 'Subject, chapter and topic performance', 'Weak topics and practice history'] },
  { id: 'revision', label: 'Revision', icon: RotateCcw, step: '7', planned: ['Mistake book and bookmarks', 'Reattempts and reminders', 'Personal notes'] },
  { id: 'rankings', label: 'Rankings', icon: Trophy, step: '8', planned: ['Leaderboards built from real accounts only'] },
  { id: 'profile', label: 'Profile', icon: User, step: '8', planned: ['Real sign-in', 'Your profile and goals'] },
]
