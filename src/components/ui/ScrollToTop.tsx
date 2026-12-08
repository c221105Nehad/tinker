import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

// On every page change: scroll to the top and move keyboard and screen-reader
// focus to the main content, because the link that was clicked no longer exists.
export function ScrollToTop() {
  const { pathname } = useLocation()
  const previous = useRef(pathname)

  useEffect(() => {
    if (previous.current === pathname) return // first load, or a re-run: leave focus alone
    previous.current = pathname
    window.scrollTo(0, 0)
    document.getElementById('main')?.focus({ preventScroll: true })
  }, [pathname])

  return null
}