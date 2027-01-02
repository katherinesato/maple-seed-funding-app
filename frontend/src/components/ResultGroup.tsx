import { useState } from 'react'
import type { ProgramMatch } from '../api/ProgramMatch.ts'
import type { FindMySupportLabels } from '../labels/FindMySupportLabels.ts'
import ProgramResultCard from './ProgramResultCard.tsx'

/** What ResultGroup receives from FindMySupport. */
type ResultGroupProps = {
  level: ProgramMatch['level']
  programs: ProgramMatch[]
  labels: FindMySupportLabels
}

/**
 * One group of results (match, maybe or not a match), as in the prototype:
 * the title with the count, the line under it and a grid of cards. The
 * "not a match" group stays closed until "Show why".
 *
 * A presentational component; the only thing it keeps is whether the "not a
 * match" group is open.
 *
 * Args:
 *   props (ResultGroupProps): The group, its programs and the words.
 *
 * Returns:
 *   JSX.Element: For example "Matches the published criteria (4)" and four
 *   cards.
 */
export default function ResultGroup({ level, programs, labels }: ResultGroupProps) {
  const [open, setOpen] = useState(false)
  const closable = level === 'not_a_match'
  const heading = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <h2 style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, fontSize: '24px', fontWeight: 400, color: '#13233D', lineHeight: 1.15 }}>
        {labels.groupTitle[level]} ({programs.length})
      </h2>
      <span style={{ fontSize: '13px', color: '#4A4F5C' }}>{labels.groupDescription[level]}</span>
    </div>
  )
  const grid = (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '14px' }}>
      {programs.map((program) => (
        <ProgramResultCard key={program.slug} program={program} labels={labels} />
      ))}
    </div>
  )
  return (
    <section style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {closable ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
          {heading}
          <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} style={{ height: '34px', padding: '0 14px', borderRadius: '10px', border: '1px solid #D3D3CD', background: '#ffffff', fontSize: '13px', fontWeight: 600, color: '#13233D', cursor: 'pointer' }}>
            {open ? labels.hide : labels.showWhy}
          </button>
        </div>
      ) : (
        heading
      )}
      {!closable && programs.length === 0 && (
        <span style={{ fontSize: '13px', color: '#4A4F5C' }}>{labels.emptyGroup}</span>
      )}
      {(!closable || open) && grid}
    </section>
  )
}
