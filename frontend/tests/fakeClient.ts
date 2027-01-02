// A fake MapleSeedClient for the page tests: answers from memory and
// remembers every request, so no server is needed.
import type { MatchRequest } from '../src/api/MatchRequest.ts'
import type { MatchResponse } from '../src/api/MatchResponse.ts'
import type { QuestionnaireResponse } from '../src/api/QuestionnaireResponse.ts'
import { CSBFP, IRAP } from './components/fixtures.ts'

export function questionnaire(language: 'en' | 'fr'): QuestionnaireResponse {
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
        key: 'employees',
        text: fr ? 'Combien d\u2019employ\u00e9s avez-vous?' : 'How many employees do you have?',
        help: fr ? 'Incluez tout le personnel.' : 'Include all staff.',
        why: fr ? 'La taille compte.' : 'Size matters.',
        options: [{ value: 'micro', label: fr ? '1 \u00e0 9' : '1 to 9' }],
      },
    ],
    not_sure_label: fr ? 'Je ne suis pas s\u00fbr(e)' : "I'm not sure",
  }
}

export function fakeClient(options: { failQuestions?: number; failMatch?: boolean } = {}) {
  let questionFailures = options.failQuestions ?? 0
  const questionsAsked: ('en' | 'fr')[] = []
  const matches: MatchRequest[] = []
  const client = {
    async questions(language: 'en' | 'fr'): Promise<QuestionnaireResponse> {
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
  }
  return { client, questionsAsked, matches }
}
