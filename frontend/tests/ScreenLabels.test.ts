import { describe, expect, test } from 'vitest'
import { SCREEN_LABELS } from '../src/ScreenLabels.ts'

function texts(value: unknown): string[] {
  if (typeof value === 'string') return [value]
  if (typeof value === 'function') return [value(2, 5)]
  return Object.values(value as object).flatMap(texts)
}

describe('ScreenLabels', () => {
  test('English and French have the same labels', () => {
    expect(Object.keys(SCREEN_LABELS.fr).sort()).toEqual(Object.keys(SCREEN_LABELS.en).sort())
    expect(texts(SCREEN_LABELS.fr)).toHaveLength(texts(SCREEN_LABELS.en).length)
  })

  test('no label is empty', () => {
    for (const text of [...texts(SCREEN_LABELS.en), ...texts(SCREEN_LABELS.fr)]) {
      expect(text.trim()).not.toBe('')
    }
  })

  test('the counter says which question this is', () => {
    expect(SCREEN_LABELS.en.questionOf(2, 5)).toBe('Question 2 of 5')
    expect(SCREEN_LABELS.fr.questionOf(2, 5)).toBe('Question 2 sur 5')
  })

  test('confirm before applying uses the words decided for the prototype', () => {
    expect(SCREEN_LABELS.en.confirmBeforeApplying).toBe('Confirm before applying')
    expect(SCREEN_LABELS.fr.confirmBeforeApplying).toBe('\u00c0 confirmer avant de pr\u00e9senter une demande')
  })
})
