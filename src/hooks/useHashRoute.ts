import { useEffect, useState } from 'react'
import { NAV, type RouteId } from '../nav'

export interface Route { page: RouteId; sub: string }

const read = (): Route => {
  const [id, sub = ''] = window.location.hash.replace(/^#\/?/, '').split('/')
  const page = NAV.find((n) => n.id === id)?.id
  return page ? { page, sub } : { page: 'home', sub: '' }
}

/** Minimal hash router (#/page/sub): works on any static host and with the Android back button. */
export function useHashRoute(): Route {
  const [route, setRoute] = useState<Route>(read)
  useEffect(() => {
    const onChange = () => {
      setRoute(read())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return route
}
