import { User, LogOut, BookOpen, Timer, Circle, Palette, Shield, ChartBar, ArrowRight } from 'lucide-react'
import { cn } from '../lib/utils'
import { useAuth } from '../context/AuthContext'
import { AdMobBanner } from '../components/AdMob'
import { useEffect } from 'react'

export function ProfilePage() {
  const { user, logout, user: authUser } = useAuth()

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-navy to-violet p-8 lg:p-12 text-center">
        <h1 className="text-4xl font-bold mb-4">Sign in to track progress</h1>
        <p className="text-muted mb-8">
          Your question attempts, streaks, and collections will sync across devices
          once you sign in.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => {}}
            className="bg-electric text-white px-6 py-3 rounded-lg hover:bg-violet/90 transition"
          >
            Continue as Guest
          </button>
          <button
            onClick={() => {}}
            className="bg-violet text-white px-6 py-3 rounded-lg hover:bg-electric/90 transition"
          >
            Sign in with Email
          </button>
        </div>
      </div>
    )
  }

  // Compute stats from user profile
  const totalSolved = authUser?.totalQuestionsSolved || 0
  const accuracy = authUser?.totalQuestionsSolved ? 72 : 0 // placeholder; compute from real data later
  const streak = authUser?.streakDays || 0
  const subjects = authUser?.subjectsPracticed || {}

  return (
    <div className="min-h-screen bg-gray-50 py-8 lg:py-12">
      <div className="max-w-3xl mx-auto px-4 lg:px-8">
        {/* Profile Header */}
        <div className="bg-white rounded-2xl p-6 lg:p-8 mb-8 shadow-sm border border-navy/20">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-16 h-16 rounded-full bg-navy flex items-center justify-center shrink-0">
              <User className="size-7 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold">{user.displayName || 'User'}</h2>
              <p className="text-muted text-sm">{user.email || ''}</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="p-3 rounded-xl bg-navy/10">
              <p className="text-muted text-xs">Solved</p>
              <p className="text-2xl font-bold">{totalSolved}</p>
            </div>
            <div className="p-3 rounded-xl bg-violet/10">
              <p className="text-muted text-xs">Accuracy</p>
              <p className="text-2xl font-bold">{Math.round(accuracy)}%</p>
            </div>
            <div className="p-3 rounded-xl bg-electric/10">
              <p className="text-muted text-xs">Streak</p>
              <p className="text-2xl font-bold">{streak} days</p>
            </div>
          </div>
        </div>

        {/* Progress Sections */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Subjects Practiced */}
          <div className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-navy/20">
            <h3 className="text-lg font-semibold mb-4">Subjects Practiced</h3>
            <p className="text-muted text-sm mb-4">
              {Object.keys(subjects || {}).length} subjects
            </p>
            <div className="space-y-3">
              {Object.entries(subjects || {}).map(([name, count]) => (
                <div key={name} className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-navy/20 flex items-center justify-center shrink-0">
                    <ArrowRight className="size-4 text-navy" />
                  </div>
                  <div>
                    <p className="font-medium">{name}</p>
                    <p className="text-sm text-muted">{count} questions</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Mock Test History */}
          <div className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-navy/20">
            <h3 className="text-lg font-semibold mb-4">Mock Test History</h3>
            <p className="text-muted text-sm">Timed practice records and scores</p>
            <p className="text-sm text-muted">Coming in Step 5</p>
          </div>

          {/* Revision Bookmark */}
          <div className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-navy/20">
            <h3 className="text-lg font-semibold mb-4">Revision Bookmarks</h3>
            <p className="text-muted text-sm">Mark questions for reattempt</p>
            <p className="text-sm text-muted">Coming in Step 7</p>
          </div>
        </div>

        {/* Action Bar */}
        <div className="mt-8 pt-8 border-t border-navy/20">
          <AdMobBanner adUnitKey="profile" testMode={false} />
          <button
            onClick={logout}
            className="w-full bg-red-100 text-red-800 py-3 rounded-lg hover:bg-red-200 transition font-medium"
          >
            Sign Out
          </button>
        </div>
      </div>
    </div>
  )
}