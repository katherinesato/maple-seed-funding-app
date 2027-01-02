import { Link } from 'react-router'
import type { Language } from '../Language.ts'
import { localePath } from '../localePath.ts'
import { SITE_LABELS } from '../labels/SiteLabels.ts'

/** What HomeFooter receives. */
type HomeFooterProps = {
  language: Language
}

/**
 * The footer of the Home page, which differs from the inner pages in the
 * prototype: one paragraph and a small menu. The "Legal notice and privacy"
 * link comes back when that page exists.
 *
 * Args:
 *   props (HomeFooterProps): The language of the page.
 *
 * Returns:
 *   JSX.Element: For example the English footer with "About the project" and
 *   "Français".
 */
export default function HomeFooter({ language }: HomeFooterProps) {
  const t = SITE_LABELS[language]
  const other: Language = language === 'en' ? 'fr' : 'en'
  return (
    <footer style={{ borderTop: '1px solid #E4E4DF' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 32px 56px', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '32px', fontSize: '14px', color: '#4A4F5C' }}>
        <p style={{ margin: 0, maxWidth: '620px' }}>{t.homeFooter}</p>
        <nav aria-label={t.footerMenu} style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
          <Link to={localePath(language, '/about')}>{t.aboutTheProject}</Link>
          <Link to={localePath(other, '/')} lang={other} hrefLang={other}>
            {t.otherLanguageName}
          </Link>
        </nav>
      </div>
    </footer>
  )
}
