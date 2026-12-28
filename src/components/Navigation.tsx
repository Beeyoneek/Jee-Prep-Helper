import { motion } from 'framer-motion'
import { NAV, type RouteId } from '../nav'
import { LogoMark, Wordmark } from './Logo'
import { User, LogOut } from 'lucide-react'

/** Bottom bar on phones, sidebar from the lg breakpoint. */
export function Navigation({ active, user, logout }: { active: RouteId; user?: { displayName: string | null } | null; logout: () => void }) {
  return (
    <nav aria-label="Main" className="glass fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 p-1.5 lg:inset-y-4 lg:right-auto lg:left-4 lg:w-56 lg:p-4">
      <div className="mb-8 hidden items-center gap-3 lg:flex">
        <LogoMark />
        <Wordmark tagline={false} />
      </div>
      <ul className="grid grid-cols-6 lg:flex lg:flex-col lg:gap-1">
        {NAV.map(({ id, label, icon: Icon }) => {
          const on = id === active
          return (
            <li key={id}>
              <a href={`#/${id}`} aria-current={on ? 'page' : undefined} className={`relative flex flex-col items-center gap-1 rounded-2xl py-2 text-[10px] transition active:scale-95 lg:flex-row lg:gap-3 lg:px-3 lg:py-3 lg:text-sm ${on ? 'text-soft' : 'text-muted hover:text-soft'}`}>
                {on && <motion.span layoutId="nav-active" className="absolute inset-0 rounded-2xl bg-gradient-to-r from-electric/30 to-violet/25" />}
                <Icon className="relative size-5" aria-hidden />
                <span className="relative">{label}</span>
              </a>
            </li>
          )
        })}
      </ul>

      {/* Right-aligned user menu on lg+ */}
      <div className="lg:flex lg:gap-3 lg:items-center">
        {user ? (
          <>
            <button
              onClick={() => {}}
              className="relative flex items-center gap-2 text-sm text-muted hover:text-soft transition"
              aria-label="Profile"
            >
              <User className="size-4" aria-hidden />
              <span>{user.displayName || 'Profile'}</span>
            </button>
            <button
              onClick={logout}
              className="relative flex items-center gap-2 text-sm text-red-600 hover:text-red-800 transition"
              aria-label="Sign out"
            >
              <LogOut className="size-4" aria-hidden />
              Sign out
            </button>
          </>
        ) : (
          <button
            onClick={() => {}}
            className="relative flex items-center gap-2 text-sm text-muted hover:text-soft transition"
            aria-label="Sign in"
          >
            <User className="size-4" aria-hidden />
            Sign in
          </button>
        )}
      </div>
    </nav>
  )
}
