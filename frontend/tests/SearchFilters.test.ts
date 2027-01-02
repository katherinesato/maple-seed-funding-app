import { describe, expect, test } from 'vitest'
import { NO_FILTERS, readFilters, toQuery, writeFilters } from '../src/SearchFilters.ts'

describe('SearchFilters', () => {
  test('the filters go to the address and come back the same', () => {
    const filters = { offeredBy: ['federal' as const], supportTypes: ['tax_credits' as const], regions: ['AB', 'CA'], text: 'export', reviewedOnly: true }
    const params = writeFilters(filters)
    expect(params.toString()).toBe('offered_by=federal&type=tax_credits&region=AB&region=CA&text=export&reviewed=1')
    expect(readFilters(params)).toEqual(filters)
  })

  test('no filter means an empty address', () => {
    expect(writeFilters(NO_FILTERS).toString()).toBe('')
    expect(readFilters(new URLSearchParams())).toEqual(NO_FILTERS)
  })

  test('provincial or territorial asks the API for both levels', () => {
    const query = toQuery({ ...NO_FILTERS, offeredBy: ['provincial_or_territorial'] }, 'fr', 24, 24)
    expect(query).toEqual({ region: [], provider_level: ['provincial', 'territorial'], support_type: [], text: '', reviewed_only: false, language: 'fr', limit: 24, offset: 24 })
  })
})
