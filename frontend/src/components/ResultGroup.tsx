import { useState } from 'react'
import type { ProgramMatch } from '../api/ProgramMatch.ts'
import type { ScreenLabels } from '../ScreenLabels.ts'
import ProgramResultCard from './ProgramResultCard.tsx'

/** What ResultGroup receives from the page. */
type ResultGroupProps = {
  level: ProgramMatch['level']
  programs: ProgramMatch[]
  labels: ScreenLabels
}

/**
 * One group of results (Match, Maybe or Not a match), with a card per program.
 *
 * A presentational component: it draws what it receives and keeps only one
 * detail of the screen itself, whether the "Not a match" group is open, as
 * in the prototype. A group with no program draws nothing.
 *
 * Args:
 *   level ('match' | 'maybe' | 'not_a_match'): Which group this is.
 *   programs (ProgramMatch[]): The results of this group, in order.
 *   labels (ScreenLabels): The words of the screen in the page's language.
 *
 * Returns:
 *   JSX.Element | null: For example "Matches the published criteria (2)"
 *   with two cards, or null when programs is empty.
 */
export default function ResultGroup({ level, programs, labels }: ResultGroupProps) {
  const [open, setOpen] = useState(level !== 'not_a_match')
  if (programs.length === 0) {
    return null
  }
  return (
    <section className={`result-group group-${level}`}>
      <h2>
        {labels.groupTitle[level]} ({programs.length})
      </h2>
      <p className="group-description">{labels.groupDescription[level]}</p>
      {level === 'not_a_match' && (
        <button type="button" className="toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? labels.hide : labels.showWhy}
        </button>
      )}
      {open && programs.map((program) => <ProgramResultCard key={program.slug} program={program} labels={labels} />)}
    </section>
  )
}
