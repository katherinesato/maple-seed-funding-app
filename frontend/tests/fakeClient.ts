// A fake MapleSeedClient for the page tests: answers from memory and
// remembers every request, so no server is needed.
import type { Language } from '../src/Language.ts'
import type { MatchRequest } from '../src/api/MatchRequest.ts'
import type { MatchResponse } from '../src/api/MatchResponse.ts'
import type { ProgramDetail } from '../src/api/ProgramDetail.ts'
import type { ProgramListResponse } from '../src/api/ProgramListResponse.ts'
import type { ProgramQuery } from '../src/api/ProgramQuery.ts'
import type { QuestionnaireResponse } from '../src/api/QuestionnaireResponse.ts'
import { CSBFP, IRAP, IRAP_DETAIL, IRAP_SUMMARY, LISTED_SUMMARY } from './components/fixtures.ts'

export function questionnaire(language: Language): QuestionnaireResponse {
  const fr = language === 'fr'
  return {
    questions: [
      {
        key: 'province',
        text: fr ? 'O\u00f9 votre entreprise est-elle \u00e9tablie?' : 'Where is your business based?',
        help: fr ? 'Choisissez la province.' : 'Pick the province.',
        why: fr ? 'Beaucoup de programmes sont limit\u00e9s.' : 'Many programs are limited.',
        options: [
          { value: 'ON', label: 'Ontario' },
          { value: 'QC', label: fr ? 'Qu\u00e9bec' : 'Quebec' },
        ],
      },
      {
        key: 'structure',
        text: fr ? 'Comment votre entreprise est-elle organis\u00e9e?' : 'How is your business set up?',
        help: fr ? 'Choisissez.' : 'Choose the closest option.',
        why: fr ? 'Certains programmes.' : 'Some programs are only for companies.',
        options: [{ value: 'for_profit_corporation', label: fr ? 'Constitu\u00e9e' : 'Incorporated, for-profit' }],
      },
    ],
    not_sure_label: fr ? 'Je ne suis pas s\u00fbr(e)' : "I'm not sure",
  }
}

export function fakeClient(options: { failQuestions?: number; failMatch?: boolean; failPrograms?: boolean; missing?: boolean } = {}) {
  let questionFailures = options.failQuestions ?? 0
  const questionsAsked: Language[] = []
  const matches: MatchRequest[] = []
  const searches: ProgramQuery[] = []
  const programsAsked: string[] = []
  const client = {
    async questions(language: Language): Promise<QuestionnaireResponse> {
      questionsAsked.push(language)
      if (questionFailures > 0) {
        questionFailures -= 1
        throw new TypeError('Failed to fetch')
      }
      return questionnaire(language)
    },
    async match(request: MatchRequest): Promise<MatchResponse> {
      matches.push(request)
      if (options.failMatch) throw new Error('The API answered 500.')
      const title = request.language === 'fr' ? 'Aide financi\u00e8re du PARI' : IRAP.title
      return { results: [{ ...IRAP, title }, CSBFP] }
    },
    async programs(query: ProgramQuery): Promise<ProgramListResponse> {
      searches.push(query)
      if (options.failPrograms) throw new TypeError('Failed to fetch')
      const page = query.offset === 0 ? [IRAP_SUMMARY, LISTED_SUMMARY] : [{ ...LISTED_SUMMARY, slug: 'third', title: 'Third program' }]
      return { total: 3, results: page }
    },
    async program(slug: string, language: Language): Promise<ProgramDetail> {
      programsAsked.push(`${slug}:${language}`)
      if (options.missing) throw new Error('The API answered 404.')
      return language === 'fr' ? { ...IRAP_DETAIL, title: 'Aide financi\u00e8re du PARI CNRC' } : IRAP_DETAIL
    },
  }
  return { client, questionsAsked, matches, searches, programsAsked }
}
