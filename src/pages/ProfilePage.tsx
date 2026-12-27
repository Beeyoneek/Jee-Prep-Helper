import { useState } from 'react'
import { User, Cloud, CloudOff, RefreshCw, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { AdMobBanner } from '../components/AdMob'

export function ProfilePage() {
  const { user, logout, signInWithEmail, signUpWithEmail, syncNow, cloudConfigured, syncStatus } = useAuth()
  const [mode, setMode] = useState<'in' | 'up'>('in')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    setError(null)
    setBusy(true)
    const err =
      mode === 'in'
        ? await signInWithEmail(email.trim(), password)
        : await signUpWithEmail(email.trim(), password, name.trim() || email.split('@')[0])
    setBusy(false)
    if (err) setError(err)
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg space-y-4">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Track your progress</h1>
          <p className="mt-2 text-sm text-muted">
            {cloudConfigured
              ? 'Sign in to sync your attempts, streaks and bookmarks across devices.'
              : 'Sign in locally to track progress. Cloud sync activates once Firebase keys are added (src/services/firebase.ts).'}
          </p>
        </div>

        <div className="glass p-6">
          <div className="mb-4 flex gap-2">
            <button
              onClick={() => setMode('in')}
              className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${mode === 'in' ? 'bg-electric/20 text-electric' : 'bg-navy/60 text-muted'}`}
            >
              Sign in
            </button>
            <button
              onClick={() => setMode('up')}
              className={`flex-1 rounded-xl py-2 text-sm font-medium transition ${mode === 'up' ? 'bg-violet/20 text-violet' : 'bg-navy/60 text-muted'}`}
            >
              Create account
            </button>
          </div>

          {mode === 'up' && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Display name"
              className="mb-3 w-full rounded-xl bg-navy/60 px-4 py-2.5 text-sm outline-none placeholder:text-muted/60"
            />
          )}
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="Email"
            className="mb-3 w-full rounded-xl bg-navy/60 px-4 py-2.5 text-sm outline-none placeholder:text-muted/60"
          />
          <input
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            placeholder="Password"
            className="mb-3 w-full rounded-xl bg-navy/60 px-4 py-2.5 text-sm outline-none placeholder:text-muted/60"
          />

          {error && <p className="mb-3 text-xs text-red-400">{error}</p>}

          <button
            onClick={submit}
            disabled={busy || !email || !password}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-electric to-violet py-2.5 text-sm font-semibold text-white transition disabled:opacity-50"
          >
            {busy && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {mode === 'in' ? 'Sign in' : 'Create account'}
          </button>
        </div>

        <div className="flex items-center justify-center gap-1.5 text-xs text-muted">
          {cloudConfigured ? <Cloud className="size-4" aria-hidden /> : <CloudOff className="size-4" aria-hidden />}
          {cloudConfigured ? 'Cloud sync available' : 'Local mode (cloud keys not set)'}
        </div>
      </div>
    )
  }

  const totalSolved = user.totalQuestionsSolved || 0
  const streak = user.streakDays || 0
  const subjects = user.subjectsPracticed || {}

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="glass p-6">
        <div className="flex items-center gap-4">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-electric to-violet">
            <User className="size-7 text-white" aria-hidden />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold">{user.displayName || 'User'}</h1>
            <p className="truncate text-sm text-muted">{user.email || 'Local account'}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-2xl bg-navy/60 py-3">
            <p className="text-[11px] text-muted">Solved</p>
            <p className="text-xl font-bold">{totalSolved}</p>
          </div>
          <div className="rounded-2xl bg-navy/60 py-3">
            <p className="text-[11px] text-muted">Streak</p>
            <p className="text-xl font-bold">{streak}d</p>
          </div>
          <div className="rounded-2xl bg-navy/60 py-3">
            <p className="text-[11px] text-muted">Subjects</p>
            <p className="text-xl font-bold">{Object.keys(subjects).length}</p>
          </div>
        </div>
      </div>

      {/* Cloud sync card */}
      <div className="glass p-6">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {cloudConfigured ? <Cloud className="size-5 text-electric" aria-hidden /> : <CloudOff className="size-5 text-muted" aria-hidden />}
            <div>
              <h2 className="text-sm font-semibold">Cloud Sync</h2>
              <p className="text-xs text-muted">
                {!cloudConfigured
                  ? 'Not configured — add Firebase keys to enable'
                  : syncStatus.error
                    ? `Error: ${syncStatus.error}`
                    : syncStatus.syncing
                      ? 'Syncing…'
                      : syncStatus.lastSyncedAt
                        ? `Last synced ${new Date(syncStatus.lastSyncedAt).toLocaleTimeString()}`
                        : syncStatus.signedIn
                          ? 'Signed in to cloud'
                          : 'Signed out of cloud'}
              </p>
            </div>
          </div>
          {cloudConfigured && (
            <button
              onClick={() => void syncNow()}
              className="flex items-center gap-1.5 rounded-xl bg-navy/60 px-3 py-2 text-xs text-muted transition hover:text-soft"
            >
              {syncStatus.syncing ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RefreshCw className="size-4" aria-hidden />}
              Sync now
            </button>
          )}
        </div>
      </div>

      {/* Subjects breakdown */}
      {Object.keys(subjects).length > 0 && (
        <div className="glass p-6">
          <h2 className="mb-3 text-sm font-semibold">Subjects practiced</h2>
          <ul className="space-y-2">
            {Object.entries(subjects).map(([name, count]) => (
              <li key={name} className="flex items-center justify-between rounded-xl bg-navy/60 px-3 py-2 text-sm">
                <span>{name}</span>
                <span className="text-muted">{count} questions</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <AdMobBanner adUnitKey="profile" testMode={false} />

      <button
        onClick={() => void logout()}
        className="w-full rounded-xl bg-red-500/10 py-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20"
      >
        Sign out
      </button>
    </div>
  )
}
