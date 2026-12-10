import { useCallback, useState } from 'react'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Ambient } from './components/Ambient'
import { Navigation } from './components/Navigation'
import { Splash } from './components/Splash'
import { useHashRoute } from './hooks/useHashRoute'
import { NAV } from './nav'
import { ComingSoon } from './pages/ComingSoon'
import { Home } from './pages/Home'
import { Practice } from './pages/Practice'
import { AuthProvider, useAuth } from './context/AuthContext'

export default function App() {
  const { page, sub } = useHashRoute()
  const { user, isLoading, login, logout } = useAuth()
  const done = useCallback(() => setSplash(false), [])
  const item = NAV.find((n) => n.id === page)!

  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <Ambient />
        <AnimatePresence>{splash && <Splash key="splash" onDone={done} />}</AnimatePresence>
        {!splash && (
          <>
            <Navigation active={page} user={user} />
            <main className="mx-auto max-w-5xl px-4 pt-6 pb-28 lg:ml-64 lg:px-8 lg:pb-10 xl:mx-auto xl:pl-72 xl:max-w-7xl">
              <motion.div key={page} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }}>
                {page === 'home' ? <Home /> : page === 'practice' ? <Practice step={sub} /> : page === 'profile' ? <ProfilePage /> : <ComingSoon item={item} />}
              </motion.div>
            </main>
          </>
        )}
      </AuthProvider>
    </MotionConfig>
  )
}
