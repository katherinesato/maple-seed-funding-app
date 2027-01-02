import type { MatchRequest } from './MatchRequest.ts'
import type { QuestionOption } from './QuestionOption.ts'

/**
 * One question of Find My Support, as GET /questions sends it.
 *
 * It mirrors the Python DTO api/question.py. The key is typed as one of the
 * answer fields of MatchRequest, so the screen cannot put an answer in a
 * field that POST /match does not know.
 *
 * Attributes:
 *   key ('province' | 'sector' | 'employees' | 'goal' | 'structure'): The
 *     field of MatchRequest that holds the answer.
 *   text (string): The question, for example "How many employees do you have?".
 *   help (string): The line under the question.
 *   why (string): Why the site asks, shown under "Why we ask".
 *   options (QuestionOption[]): The options, without "I'm not sure".
 */
export type Question = {
  key: Exclude<keyof MatchRequest, 'language'>
  text: string
  help: string
  why: string
  options: QuestionOption[]
}
