import type { CriterionVerdict } from '../api/CriterionVerdict.ts'
import type { ProgramMatch } from '../api/ProgramMatch.ts'
import type { ScreenLabels } from '../ScreenLabels.ts'

/** The mark shown before each rule, by verdict. */
const MARK: Record<CriterionVerdict['verdict'], string> = {
  fits: '\u2713',
  to_confirm: '?',
  does_not_fit: '\u2717',
  confirm_before_applying: '!',
}

/** What ProgramResultCard receives from ResultGroup. */
type ProgramResultCardProps = {
  program: ProgramMatch
  labels: ScreenLabels
}

/**
 * One program in the results: its rules, what to confirm and the official link.
 *
 * A presentational component: it only draws the ProgramMatch it receives,
 * already in the page's language.
 *
 * Args:
 *   program (ProgramMatch): One result of POST /match.
 *   labels (ScreenLabels): The words of the screen in the page's language.
 *
 * Returns:
 *   JSX.Element: For example the IRAP card with "Matches criteria", one line
 *   per rule with ✓, ? or ✗, the "Confirm before applying" list and the link
 *   "Official site".
 */
export default function ProgramResultCard({ program, labels }: ProgramResultCardProps) {
  return (
    <article className={`result-card result-${program.level}`}>
      <span className="badge">{labels.badge[program.level]}</span>
      <h3>{program.title}</h3>
      <p className="provider">{program.provider}</p>
      <p>{program.summary}</p>
      <ul className="rules">
        {program.criteria.map((rule) => (
          renderRule(rule, labels)
        ))}
      </ul>
      {program.confirm_before_applying.length > 0 && (
        <section className="confirm-before-applying">
          <h4>{labels.confirmBeforeApplying}</h4>
          <ul className="rules">
            {program.confirm_before_applying.map((rule) => (
              renderRule(rule, labels)
            ))}
          </ul>
        </section>
      )}
      {program.official_url && (
        <a className="official-link" href={program.official_url} target="_blank" rel="noopener noreferrer">
          {labels.officialSite}{' \u2197'}
        </a>
      )}
    </article>
  )
}

/**
 * Draw one rule of the card: its mark, its explanation and its source link.
 *
 * A plain helper function, not a component of its own, so the file keeps a
 * single component, like a private method of a Java class.
 *
 * Args:
 *   rule (CriterionVerdict): The rule and its verdict.
 *   labels (ScreenLabels): The words of the screen in the page's language.
 *
 * Returns:
 *   JSX.Element: For example "✓ Offered across Canada · Source".
 */
function renderRule(rule: CriterionVerdict, labels: ScreenLabels) {
  return (
    <li key={rule.position} className={`rule rule-${rule.verdict}`}>
      <span className="mark" aria-label={labels.verdict[rule.verdict]}>
        {MARK[rule.verdict]}
      </span>{' '}
      {rule.explanation}
      {rule.source_url && (
        <>
          {' \u00b7 '}
          <a href={rule.source_url} target="_blank" rel="noopener noreferrer">
            {labels.source}
          </a>
        </>
      )}
    </li>
  )
}
