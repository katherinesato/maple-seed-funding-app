import type { CriterionVerdict } from '../api/CriterionVerdict.ts'
import type { ProgramMatch } from '../api/ProgramMatch.ts'
import type { FindMySupportLabels } from '../labels/FindMySupportLabels.ts'

/** What ProgramResultCard receives from ResultGroup. */
type ProgramResultCardProps = {
  program: ProgramMatch
  labels: FindMySupportLabels
}

/** The mark and colours of each verdict, as in the prototype. */
const MARKS: Record<CriterionVerdict['verdict'], { mark: string; bg: string; fg: string }> = {
  fits: { mark: '\u2713', bg: '#E5EFE6', fg: '#1E5A3C' },
  to_confirm: { mark: '?', bg: '#F8EEDD', fg: '#8A4E0E' },
  confirm_before_applying: { mark: '?', bg: '#F8EEDD', fg: '#8A4E0E' },
  does_not_fit: { mark: '\u2013', bg: '#F1F1EE', fg: '#4A4F5C' },
}

/**
 * The card of one result, as in the prototype: the tags, the name, the entity,
 * one line per rule with its mark and the link to the official site.
 *
 * A presentational component. The rules to check before applying come after
 * the others, with the "?" mark. The "Save to my list" button of the
 * prototype waits for accounts.
 *
 * Args:
 *   props (ProgramResultCardProps): The result and the words of the page.
 *
 * Returns:
 *   JSX.Element: For example the IRAP card with "Federal government",
 *   "Matches criteria" and five lines marked ✓.
 */
export default function ProgramResultCard({ program, labels }: ProgramResultCardProps) {
  const isMatch = program.level === 'match'
  const level = program.provider_level
  const isFederal = level === 'federal'
  const rules = [...program.criteria, ...program.confirm_before_applying]
  return (
    <article style={{ border: '1px solid #E4E4DF', borderRadius: '12px', background: '#ffffff', padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
        {level !== 'unknown' && (
          <span style={{ padding: '3px 9px', borderRadius: '6px', background: isFederal ? '#F1F1EE' : '#EFEAF4', color: isFederal ? '#13233D' : '#5B3F8F', fontSize: '11px', fontWeight: 600 }}>
            {labels.providerLevel[level]}
          </span>
        )}
        <span style={{ padding: '3px 9px', borderRadius: '6px', background: isMatch ? '#E5EFE6' : '#F1F1EE', color: isMatch ? '#1E5A3C' : '#3D4352', fontSize: '11px', fontWeight: 600 }}>
          {labels.badge[program.level]}
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
        <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 700, lineHeight: 1.3, color: '#13233D' }}>{program.title}</h3>
        <span style={{ fontSize: '13px', color: '#4A4F5C' }}>{program.provider}</span>
      </div>
      <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {rules.map((rule) => {
          const style = MARKS[rule.verdict]
          return (
            <li key={`${rule.verdict}-${rule.position}`} style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', fontSize: '13px', lineHeight: 1.5, color: '#33384A' }}>
              <span aria-hidden="true" style={{ width: '16px', height: '16px', borderRadius: '50%', background: style.bg, color: style.fg, fontSize: '10px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto', marginTop: '2px' }}>
                {style.mark}
              </span>
              {rule.explanation}
            </li>
          )
        })}
      </ul>
      {program.official_url !== null && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
          <a href={program.official_url} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', height: '36px', padding: '0 14px', borderRadius: '10px', border: '1px solid #D3D3CD', background: '#ffffff', fontSize: '13px', fontWeight: 600, color: '#13233D' }}>
            {labels.officialSite}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#13233D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17L17 7M8 7h9v9" />
            </svg>
          </a>
        </div>
      )}
    </article>
  )
}
