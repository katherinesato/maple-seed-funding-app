import { describe, expect, test } from 'vitest'
import { ABOUT_LABELS } from '../../src/labels/AboutLabels.ts'
import { FIND_MY_SUPPORT_LABELS } from '../../src/labels/FindMySupportLabels.ts'
import { HOME_LABELS } from '../../src/labels/HomeLabels.ts'
import { PROGRAM_LABELS } from '../../src/labels/ProgramLabels.ts'
import { SEARCH_LABELS } from '../../src/labels/SearchLabels.ts'
import { SITE_LABELS } from '../../src/labels/SiteLabels.ts'

const TABLES = { ABOUT_LABELS, FIND_MY_SUPPORT_LABELS, HOME_LABELS, PROGRAM_LABELS, SEARCH_LABELS, SITE_LABELS }

describe.each(Object.entries(TABLES))('%s', (_name, table) => {
  test('English and French have the same words, none of them empty', () => {
    expect(Object.keys(table.fr)).toEqual(Object.keys(table.en))
    for (const language of ['en', 'fr'] as const) {
      for (const value of Object.values(table[language])) {
        if (typeof value === 'string') expect(value.trim()).not.toBe('')
      }
    }
  })
})

describe('labels with numbers', () => {
  test('the counters and amounts follow each language', () => {
    expect(FIND_MY_SUPPORT_LABELS.fr.questionOf(2, 5)).toBe('Question 2 sur 5')
    expect(FIND_MY_SUPPORT_LABELS.en.stillMatch(6, 8)).toBe('6 of 8 programs still match')
    expect(SEARCH_LABELS.en.showing(24, 1615)).toBe('Showing 24 of 1615 programs')
    expect(SEARCH_LABELS.en.upTo(50000)).toBe('Up to $50K')
    expect(SEARCH_LABELS.en.upTo(2500000)).toBe('Up to $2.5M')
    expect(SEARCH_LABELS.fr.upTo(1000000)).toBe("Jusqu'\u00e0 1 M$")
  })
})
