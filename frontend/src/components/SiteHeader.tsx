import { Link, useLocation } from 'react-router'
import type { Language } from '../Language.ts'
import { localePath, otherLanguagePath } from '../localePath.ts'
import { SITE_LABELS } from '../labels/SiteLabels.ts'

/** The pages of the main menu; null on pages outside it, like Home. */
export type MenuPage = 'search' | 'find-my-support' | 'about' | null

/** What SiteHeader receives. */
type SiteHeaderProps = {
  language: Language
  current: MenuPage
}

/** The style of a menu item; the current page is navy with an amber line. */
function menuStyle(isCurrent: boolean): React.CSSProperties {
  return {
    padding: '8px 0',
    fontSize: '13.5px',
    fontWeight: isCurrent ? 600 : 500,
    color: isCurrent ? '#13233D' : '#4A4F5C',
    boxShadow: isCurrent ? 'inset 0 -2px 0 #9C5B12' : undefined,
    whiteSpace: 'nowrap',
  }
}

/**
 * The notice strip and the header of every page (option 7 of the prototype).
 *
 * A presentational component: it only shows the logo, the menu and the
 * FR / EN link. The Log in button of the prototype waits for accounts.
 *
 * Args:
 *   props (SiteHeaderProps): The language and the current menu page.
 *
 * Returns:
 *   JSX.Element: For example the English header with "Search" underlined
 *   on the Search page.
 */
export default function SiteHeader({ language, current }: SiteHeaderProps) {
  const t = SITE_LABELS[language]
  const { pathname } = useLocation()
  const items: { page: Exclude<MenuPage, null>; label: string }[] = [
    { page: 'search', label: t.search },
    { page: 'find-my-support', label: t.findMySupport },
    { page: 'about', label: t.about },
  ]
  const other: Language = language === 'en' ? 'fr' : 'en'
  return (
    <>
      <div style={{ background: '#ffffff', borderBottom: '1px solid #E4E4DF', textAlign: 'center', fontSize: '12px', color: '#4A4F5C', padding: '7px 16px' }}>
        {t.notice}
      </div>
      <header style={{ borderBottom: '1px solid #E4E4DF', background: '#ffffff' }}>
        <div className="ms-hd" style={{ maxWidth: '1200px', margin: '0 auto', padding: '14px 24px', boxSizing: 'border-box' }}>
          <Link to={localePath(language, '/')} aria-label={t.brandName} style={{ display: 'flex', alignItems: 'center', gap: '10px', justifySelf: 'start', textDecoration: 'none' }}>
            <svg width="28" height="28" viewBox="0 0 32 32" role="img" aria-hidden="true">
              <path d="M16 21C16.5 14 20 8.5 27 5.5C27.5 12.5 23 19 16 22.5Z" fill="#13233D" />
              <g transform="translate(32 0) scale(-1 1)">
                <path d="M16 21C16.5 14 20 8.5 27 5.5C27.5 12.5 23 19 16 22.5Z" fill="#13233D" />
              </g>
              <ellipse cx="16" cy="24.5" rx="4.2" ry="4.6" fill="#9C5B12" />
            </svg>
            <span style={{ fontFamily: "'Newsreader', Georgia, serif", fontSize: '21px', letterSpacing: '-0.01em', color: '#13233D', whiteSpace: 'nowrap' }}>Maple Seed</span>
            <span style={{ fontSize: '12px', letterSpacing: '0.04em', color: '#66665F', borderLeft: '1px solid #D3D3CD', paddingLeft: '10px', whiteSpace: 'nowrap' }}>{t.brandSub}</span>
          </Link>
          <nav aria-label={t.mainMenu} style={{ display: 'flex', alignItems: 'center', gap: '30px' }}>
            {items.map((item) => (
              <Link
                key={item.page}
                to={localePath(language, `/${item.page}`)}
                aria-current={item.page === current ? 'page' : undefined}
                style={{ ...menuStyle(item.page === current), textDecoration: 'none' }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '18px' }}>
            <Link to={otherLanguagePath(pathname)} lang={other} hrefLang={other} style={{ padding: '6px 2px', fontSize: '13px', fontWeight: 600, color: '#4A4F5C', textDecoration: 'none' }}>
              {t.otherLanguage}
            </Link>
          </div>
        </div>
      </header>
    </>
  )
}
