import type { Question } from './Question.ts'

/**
 * The JSON that GET /questions sends.
 *
 * It mirrors the Python DTO api/questionnaire_response.py.
 *
 * Attributes:
 *   questions (Question[]): The five questions, in the order the screen asks
 *     them.
 *   not_sure_label (string): The words of "I'm not sure", offered in every
 *     question.
 */
export type QuestionnaireResponse = {
  questions: Question[]
  not_sure_label: string
}
