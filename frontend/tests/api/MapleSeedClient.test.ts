import { describe, expect, test } from 'vitest'
import { MapleSeedClient } from '../../src/api/MapleSeedClient.ts'
import type { QuestionnaireResponse } from '../../src/api/QuestionnaireResponse.ts'

type Call = { url: string; init?: RequestInit }

function fakeFetch(body: unknown, status = 200) {
  const calls: Call[] = []
  const fetchFn = async (input: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(input), init })
    return new Response(JSON.stringify(body), { status })
  }
  return { calls, fetchFn: fetchFn as typeof fetch }
}

const QUESTIONNAIRE: QuestionnaireResponse = {
  questions: [
    {
      key: 'employees',
      text: 'Combien d\u2019employ\u00e9s avez-vous?',
      help: 'Incluez le personnel \u00e0 temps plein et \u00e0 temps partiel.',
      why: 'L\u2019admissibilit\u00e9 d\u00e9pend souvent de la taille.',
      options: [{ value: 'micro', label: '1 \u00e0 9' }],
    },
  ],
  not_sure_label: 'Je ne suis pas s\u00fbr(e)',
}

describe('MapleSeedClient', () => {
  test('questions asks GET /api/questions with the language', async () => {
    const { calls, fetchFn } = fakeFetch(QUESTIONNAIRE)
    await new MapleSeedClient(fetchFn).questions('fr')
    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('/api/questions?language=fr')
    expect(calls[0].init?.method ?? 'GET').toBe('GET')
  })

  test('questions returns the questionnaire as the API sent it', async () => {
    const { fetchFn } = fakeFetch(QUESTIONNAIRE)
    const answer = await new MapleSeedClient(fetchFn).questions('fr')
    expect(answer.not_sure_label).toBe('Je ne suis pas s\u00fbr(e)')
    expect(answer.questions[0].options[0]).toEqual({ value: 'micro', label: '1 \u00e0 9' })
  })

  test('match posts the answers as JSON to /api/match', async () => {
    const { calls, fetchFn } = fakeFetch({ results: [] })
    await new MapleSeedClient(fetchFn).match({ province: 'ON', language: 'en' })
    expect(calls[0].url).toBe('/api/match')
    expect(calls[0].init?.method).toBe('POST')
    expect(new Headers(calls[0].init?.headers).get('Content-Type')).toBe('application/json')
  })

  test('match sends null for the answers the person is not sure about', async () => {
    const { calls, fetchFn } = fakeFetch({ results: [] })
    await new MapleSeedClient(fetchFn).match({
      province: 'ON',
      sector: null,
      employees: 'micro',
      goal: null,
      structure: null,
      language: 'fr',
    })
    expect(JSON.parse(String(calls[0].init?.body))).toEqual({
      province: 'ON',
      sector: null,
      employees: 'micro',
      goal: null,
      structure: null,
      language: 'fr',
    })
  })

  test('match returns the results of the API', async () => {
    const result = {
      slug: 'nrc-irap-financial-assistance',
      title: 'IRAP',
      summary: 'Advice and funding.',
      provider: 'National Research Council Canada',
      official_url: null,
      level: 'match',
      criteria: [],
      confirm_before_applying: [],
    }
    const { fetchFn } = fakeFetch({ results: [result] })
    const answer = await new MapleSeedClient(fetchFn).match({ language: 'en' })
    expect(answer.results).toEqual([result])
  })

  test('an error code from the API becomes an Error', async () => {
    const { fetchFn } = fakeFetch({ detail: 'wrong field' }, 422)
    await expect(new MapleSeedClient(fetchFn).match({ language: 'en' })).rejects.toThrow(
      'The API answered 422.',
    )
  })

  test('an API that cannot be reached becomes an Error', async () => {
    const fetchFn = (async () => {
      throw new TypeError('Failed to fetch')
    }) as typeof fetch
    await expect(new MapleSeedClient(fetchFn).questions('en')).rejects.toThrow('Failed to fetch')
  })

  test('another start of the address can be given', async () => {
    const { calls, fetchFn } = fakeFetch(QUESTIONNAIRE)
    await new MapleSeedClient(fetchFn, 'http://localhost:8000').questions('en')
    expect(calls[0].url).toBe('http://localhost:8000/questions?language=en')
  })

  test('programs writes every filter in the address, one parameter per value', async () => {
    const { calls, fetchFn } = fakeFetch({ total: 0, results: [] })
    await new MapleSeedClient(fetchFn).programs({
      region: ['AB', 'CA'],
      provider_level: ['federal'],
      support_type: ['tax_credits'],
      text: ' export ',
      reviewed_only: true,
      language: 'fr',
      limit: 24,
      offset: 48,
    })
    expect(calls[0].url).toBe(
      '/api/programs?region=AB&region=CA&provider_level=federal&support_type=tax_credits&text=export&reviewed_only=true&language=fr&limit=24&offset=48',
    )
  })

  test('programs leaves out the empty filters', async () => {
    const { calls, fetchFn } = fakeFetch({ total: 0, results: [] })
    await new MapleSeedClient(fetchFn).programs({ region: [], provider_level: [], support_type: [], text: '', reviewed_only: false, language: 'en', limit: 24, offset: 0 })
    expect(calls[0].url).toBe('/api/programs?language=en&limit=24&offset=0')
  })

  test('program asks GET /api/programs/{slug} and reports a 404', async () => {
    const found = fakeFetch({ slug: 'irap' })
    await new MapleSeedClient(found.fetchFn).program('nrc irap', 'fr')
    expect(found.calls[0].url).toBe('/api/programs/nrc%20irap?language=fr')
    const missing = fakeFetch({ detail: 'Program not found' }, 404)
    await expect(new MapleSeedClient(missing.fetchFn).program('x', 'en')).rejects.toThrow('The API answered 404.')
  })
})

