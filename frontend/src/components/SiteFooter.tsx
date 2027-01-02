import type { Language } from '../Language.ts'
import { SITE_LABELS } from '../labels/SiteLabels.ts'

/** What SiteFooter receives. */
type SiteFooterProps = {
  language: Language
}

/**
 * The footer of the inner pages (Search, Find My Support, Program details and
 * About), as in the prototype. The "Legal notice and privacy" link comes back
 * when that page exists.
 *
 * Args:
 *   props (SiteFooterProps): The language of the page.
 *
 * Returns:
 *   JSX.Element: For example the footer with the disclaimer in French.
 */
export default function SiteFooter({ language }: SiteFooterProps) {
  const t = SITE_LABELS[language]
  return (
    <footer style={{ borderTop: '1px solid #E4E4DF', background: '#ffffff' }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '24px', boxSizing: 'border-box', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '12px', fontSize: '13px', color: '#4A4F5C' }}>
        <span>{t.copyright}</span>
        <span>{t.dataCredit}</span>
        <p style={{ flex: '1 1 100%', margin: '8px 0 0', paddingTop: '14px', borderTop: '1px solid #ECECE8', fontSize: '12px', lineHeight: 1.6, color: '#4A4F5C' }}>
          <b style={{ color: '#33384A' }}>{t.disclaimerTitle}</b> {t.disclaimer}
        </p>
      </div>
    </footer>
  )
}
