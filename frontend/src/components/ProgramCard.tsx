import { Link } from 'react-router'
import type { ProgramSummary } from '../api/ProgramSummary.ts'
import type { SupportType } from '../api/SupportType.ts'
import type { Language } from '../Language.ts'
import { localePath } from '../localePath.ts'
import type { SearchLabels } from '../labels/SearchLabels.ts'

/** What ProgramCard receives from Search. */
type ProgramCardProps = {
  program: ProgramSummary
  language: Language
  labels: SearchLabels
}

/** The line icons of the prototype, one per kind of support. */
const ICONS: Record<SupportType, string> = {
  grants_and_funding: 'M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3',
  researchers_and_facilities: 'M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3',
  tax_credits: 'M6 3h12v18H6zM12 7v10M14.5 9.2c-.6-.8-1.5-1-2.5-1-1.4 0-2.3.7-2.3 1.7s.9 1.4 2.3 1.6c1.4.2 2.3.6 2.3 1.6s-.9 1.7-2.3 1.7c-1 0-1.9-.3-2.5-1',
  loans_and_capital: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',
  wage_subsidies_and_internships: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 4.2a3.5 3.5 0 0 1 0 6.6',
  expert_advice: 'M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 4.2a3.5 3.5 0 0 1 0 6.6',
  partnerships_and_collaboration: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z',
  tariff_related_support: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z',
  other_support: 'M5 19c0-8 5-13 14-14 0 9-5 14-13 14M5 19l7-7',
}

/** The colours of the tag of each kind of entity, as on the Search page of the prototype. */
const LEVEL_COLOURS: Record<string, { bg: string; fg: string }> = {
  federal: { bg: '#E1E7F0', fg: '#1F3354' },
  provincial: { bg: '#EFEAF4', fg: '#5B3F8F' },
  territorial: { bg: '#EFEAF4', fg: '#5B3F8F' },
  municipal: { bg: '#EFEAF4', fg: '#5B3F8F' },
  private: { bg: '#E4EEEE', fg: '#2F5E6B' },
  non_profit: { bg: '#F6E9EE', fg: '#8A3A5E' },
}

/**
 * The card of one program in the directory, as in the prototype: the icon,
 * the tag of the entity, "Criteria not yet reviewed" when it applies, the
 * title, the entity, the summary, the tags of type and amount, the place and
 * "View details". The save button waits for accounts.
 *
 * Args:
 *   props (ProgramCardProps): The program, the language and the words.
 *
 * Returns:
 *   JSX.Element: For example the IRAP card with "Federal government",
 *   "Grants and funding" and "National".
 */
export default function ProgramCard({ program, language, labels }: ProgramCardProps) {
  const level = program.provider_level
  const colours = LEVEL_COLOURS[level]
  const page = localePath(language, `/programs/${program.slug}`)
  const tags = [labels.supportTypes[program.support_type]]
  if (program.max_amount_cad !== null) tags.unshift(labels.upTo(program.max_amount_cad))
  const national = program.regions.length === 1 && program.regions[0] === labels.regions.CA
  const place = national ? labels.national : program.regions.join(', ')
  return (
    <article style={{ border: '1px solid #E4E4DF', borderRadius: '14px', background: '#ffffff', padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' }}>
        <span style={{ width: '36px', height: '36px', borderRadius: '10px', background: '#F7EBD8', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9C5B12" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d={ICONS[program.support_type]} />
          </svg>
        </span>
      </div>
      {colours && level !== 'unknown' && (
        <span style={{ alignSelf: 'flex-start', padding: '3px 8px', borderRadius: '6px', fontSize: '11px', fontWeight: 600, background: colours.bg, color: colours.fg }}>
          {labels.providerLevel[level]}
        </span>
      )}
      {program.status !== 'active' && (
        <span style={{ alignSelf: 'flex-start', display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 8px', border: '1px dashed #C9BFAE', borderRadius: '6px', background: '#F8F8F6', fontSize: '11px', fontWeight: 600, color: '#4A4F5C' }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#4A4F5C" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v4M12 16v.01" />
          </svg>
          {labels.notReviewed}
        </span>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <h3 style={{ margin: 0, fontSize: '15px', lineHeight: 1.3, fontWeight: 700, color: '#13233D' }}>
          <Link to={page}>{program.title}</Link>
        </h3>
        <span style={{ fontSize: '13px', color: '#4A4F5C' }}>{program.provider}</span>
      </div>
      <p style={{ margin: 0, flex: 1, fontSize: '13px', lineHeight: 1.5, color: '#3D4352' }}>{program.summary}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {tags.map((tag) => (
          <span key={tag} style={{ padding: '3px 8px', border: '1px solid #E4E4DF', borderRadius: '6px', background: '#F8F8F6', fontSize: '11px', fontWeight: 500, color: '#33384A' }}>
            {tag}
          </span>
        ))}
      </div>
      <div style={{ borderTop: '1px solid #ECECE8', paddingTop: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', fontSize: '13px' }}>
        <span style={{ color: '#4A4F5C' }}>{place}</span>
        <Link to={page} aria-label={`${labels.viewDetails}: ${program.title}`} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: '#13233D', fontWeight: 600, whiteSpace: 'nowrap' }}>
          {labels.viewDetails}
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#13233D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17L17 7M8 7h9v9" />
          </svg>
        </Link>
      </div>
    </article>
  )
}
