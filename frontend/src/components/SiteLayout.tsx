import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import type { Language } from '../Language.ts'
import HomeFooter from './HomeFooter.tsx'
import SiteFooter from './SiteFooter.tsx'
import SiteHeader, { type MenuPage } from './SiteHeader.tsx'

/** What SiteLayout receives. */
type SiteLayoutProps = {
  language: Language
}

/**
 * Which menu item the address belongs to; a program page belongs to Search,
 * as in the prototype.
 *
 * Args:
 *   path (string): The address without the /fr part, for example "/programs/irap".
 *
 * Returns:
 *   MenuPage: For example "search" for "/programs/irap" and null for "/".
 */
function menuPageOf(path: string): MenuPage {
  if (path.startsWith('/search') || path.startsWith('/programs')) return 'search'
  if (path.startsWith('/find-my-support')) return 'find-my-support'
  if (path.startsWith('/about')) return 'about'
  return null
}

/**
 * The frame of every page: header, the page itself (Outlet) and the footer.
 *
 * Like a template in a Java web framework: the pages fill the middle, and
 * React Router decides which page that is from the address. It also tells the
 * browser the language of the page and goes back to the top when the page
 * changes.
 *
 * Args:
 *   props (SiteLayoutProps): The language of this branch of the site.
 *
 * Returns:
 *   JSX.Element: For example the Home page with its own footer, or the Search
 *   page with the footer of the inner pages.
 */
export default function SiteLayout({ language }: SiteLayoutProps) {
  const { pathname } = useLocation()
  const path = language === 'fr' ? pathname.slice(3) || '/' : pathname
  const isHome = path === '/'

  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  if (isHome) {
    return (
      <div className="home" style={{ background: '#F8F8F6', color: '#13233D', fontFamily: "'IBM Plex Sans', system-ui, sans-serif", fontSize: '16px', lineHeight: 1.6 }}>
        <SiteHeader language={language} current={null} />
        <Outlet />
        <HomeFooter language={language} />
      </div>
    )
  }
  return (
    <div style={{ width: '100%', minHeight: '100vh', background: path.startsWith('/about') ? '#ffffff' : '#F8F8F6', display: 'flex', flexDirection: 'column' }}>
      <SiteHeader language={language} current={menuPageOf(path)} />
      <Outlet />
      <div style={{ flex: 1 }} />
      <SiteFooter language={language} />
    </div>
  )
}
