import { useState } from 'react'
import type { FindMySupportLabels } from '../labels/FindMySupportLabels.ts'

/** What ApplyChecklist receives from FindMySupport. */
type ApplyChecklistProps = {
  labels: FindMySupportLabels
}

/**
 * The "Before you apply" card of the results, as in the prototype: five
 * things to prepare that the person can tick. The ticks live only on this
 * page, like the answers.
 *
 * Args:
 *   props (ApplyChecklistProps): The words of the page.
 *
 * Returns:
 *   JSX.Element: For example the checklist with "Your business number (BN)
 *   and a CRA business account" ticked and struck through.
 */
export default function ApplyChecklist({ labels }: ApplyChecklistProps) {
  const [ticked, setTicked] = useState<Set<number>>(new Set())

  /**
   * Tick or untick one item.
   *
   * Args:
   *   index (number): The position of the item, from 0.
   */
  function toggle(index: number) {
    const next = new Set(ticked)
    if (next.has(index)) next.delete(index)
    else next.add(index)
    setTicked(next)
  }

  return (
    <section style={{ border: '1px solid #E4E4DF', borderRadius: '14px', background: '#ffffff', padding: '28px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <h2 style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, fontSize: '24px', fontWeight: 400, color: '#13233D', lineHeight: 1.15 }}>
        {labels.beforeYouApply}
      </h2>
      <p style={{ margin: 0, fontSize: '13px', color: '#4A4F5C' }}>{labels.checklistIntro}</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        {labels.checklist.map((item, index) => {
          const on = ticked.has(index)
          return (
            <button key={item} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(index)} style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '12px 14px', borderRadius: '10px', border: '1px solid #ECECE8', background: '#FDFBF7', fontSize: '14px', lineHeight: 1.5, color: '#13233D', textAlign: 'left', cursor: 'pointer' }}>
              <span style={{ width: '20px', height: '20px', borderRadius: '6px', boxSizing: 'border-box', flex: '0 0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', border: on ? '1.5px solid #1E5A3C' : '1.5px solid #8A8A84', background: on ? '#1E5A3C' : '#ffffff', marginTop: '1px' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={on ? '#ffffff' : 'transparent'} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M5 12l5 5 9-10" />
                </svg>
              </span>
              <span style={{ textDecoration: on ? 'line-through' : 'none', color: on ? '#4A4F5C' : '#13233D' }}>{item}</span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
