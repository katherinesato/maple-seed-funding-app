import type { Question } from '../api/Question.ts'
import type { FindMySupportLabels } from '../labels/FindMySupportLabels.ts'

/** What QuestionStep receives from FindMySupport. */
type QuestionStepProps = {
  question: Question
  position: number
  total: number
  stillMatch: string | null
  answer: string | null | undefined
  notSureLabel: string | null
  labels: FindMySupportLabels
  onAnswer: (value: string | null) => void
  onBack: () => void
  onNext: () => void
  isLast: boolean
}

/** One choice of the question: a code, or null for "I'm not sure". */
type Choice = { value: string | null; label: string }

/**
 * The card of one question, as in the prototype: the counter, the pill with
 * the programs that still match, the progress bar, the options, the "why we
 * ask" note and the Back and Next buttons.
 *
 * A presentational component: it keeps nothing; each click is sent up to
 * FindMySupport through onAnswer, onBack or onNext (like a listener in Swing).
 *
 * Args:
 *   props (QuestionStepProps): The question, where it is (position of total),
 *     the pill text, the answer so far, the "I'm not sure" label (only for
 *     the questions that offer it), the words and the three callbacks.
 *
 * Returns:
 *   JSX.Element: For example "Question 1 of 5" with the provinces and
 *   "6 of 8 programs still match".
 */
export default function QuestionStep(props: QuestionStepProps) {
  const { question, position, total, stillMatch, answer, notSureLabel, labels } = props
  const choices: Choice[] = question.options.map((o) => ({ value: o.value, label: o.label }))
  if (notSureLabel !== null) choices.push({ value: null, label: notSureLabel })
  const answered = answer !== undefined
  const progress = Math.round(((position - 1 + (answered ? 1 : 0)) / total) * 100)

  return (
    <>
      <section style={{ border: '1px solid #E4E4DF', borderRadius: '16px', background: '#ffffff', overflow: 'hidden' }}>
        <div style={{ padding: '24px 28px 0', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '11px', letterSpacing: '0.06em', fontWeight: 600, color: '#4A4F5C' }}>
              {labels.questionOf(position, total)}
            </span>
            {stillMatch !== null && (
              <span role="status" style={{ padding: '4px 10px', borderRadius: '999px', background: '#F1F1EE', border: '1px solid #E4E4DF', color: '#13233D', fontSize: '12px', fontWeight: 600 }}>
                {stillMatch}
              </span>
            )}
          </div>
          <div style={{ height: '4px', borderRadius: '2px', background: '#ECECE8', overflow: 'hidden' }}>
            <div style={{ width: `${progress}%`, height: '100%', background: '#13233D' }} />
          </div>
        </div>
        <div style={{ padding: '24px 28px 8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <h2 id={`question-${question.key}`} style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, fontSize: '28px', lineHeight: 1.25, fontWeight: 400, letterSpacing: '-0.015em', color: '#13233D' }}>
            {question.text}
          </h2>
          <p style={{ margin: 0, fontSize: '14px', color: '#4A4F5C' }}>{question.help}</p>
        </div>
        <div role="radiogroup" aria-labelledby={`question-${question.key}`} style={{ padding: '16px 28px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
          {choices.map((choice) => {
            const on = answered && answer === choice.value
            return (
              <button
                key={choice.value ?? 'not-sure'}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => props.onAnswer(choice.value)}
                style={{ display: 'flex', alignItems: 'center', gap: '12px', minHeight: '52px', padding: '10px 16px', borderRadius: '10px', fontSize: '14px', color: '#13233D', cursor: 'pointer', textAlign: 'left', border: on ? '1.5px solid #13233D' : '1px solid #D3D3CD', background: on ? '#F1F1EE' : '#ffffff' }}
              >
                <span style={{ width: '16px', height: '16px', borderRadius: '50%', boxSizing: 'border-box', flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', border: on ? '1.5px solid #13233D' : '1.5px solid #8A8A84' }}>
                  <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: on ? '#13233D' : 'transparent' }} />
                </span>
                {choice.label}
              </button>
            )
          })}
        </div>
        <div style={{ margin: '8px 28px 24px', display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 16px', border: '1px solid #E4E4DF', borderRadius: '10px', background: '#F1F1EE' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#13233D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '1px' }}>
            <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8v.01" />
          </svg>
          <span style={{ fontSize: '13px', lineHeight: 1.6, color: '#1F2633' }}>
            <b>{labels.whyWeAsk}</b> {question.why}
          </span>
        </div>
        <div style={{ borderTop: '1px solid #ECECE8', padding: '16px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
          <button type="button" onClick={props.onBack} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: '40px', padding: '0 16px', borderRadius: '10px', border: '1px solid #D3D3CD', background: '#ffffff', fontSize: '13px', fontWeight: 600, color: '#13233D', cursor: 'pointer' }}>
            {labels.back}
          </button>
          <button type="button" onClick={props.onNext} disabled={!answered} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: '40px', padding: '0 18px', border: 0, borderRadius: '10px', fontSize: '13px', fontWeight: 600, color: '#ffffff', background: answered ? '#13233D' : '#D3D3CD', cursor: answered ? 'pointer' : 'not-allowed' }}>
            {props.isLast ? labels.seeResults : labels.next}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </section>
      <span style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#4A4F5C' }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#4A4F5C" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
        </svg>
        {labels.sessionNote}
      </span>
    </>
  )
}
