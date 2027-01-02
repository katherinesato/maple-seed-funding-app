import type { Language } from '../Language.ts'

/**
 * The JSON that POST /match receives: the five answers and the language.
 *
 * It mirrors the Python DTO api/match_request.py, field by field. Every
 * answer may be null, which is how "I'm not sure" travels; a field left out
 * means the same. The values are the codes that GET /questions sends, for
 * example "ON" or "micro".
 *
 * Attributes:
 *   province (string | null): Answer to question 1, for example "ON".
 *   sector (string | null): Answer to question 2, for example "manufacturing".
 *   employees (string | null): Answer to question 3, for example "micro".
 *   goal (string | null): Answer to question 4, for example "export".
 *   structure (string | null): Answer to question 5, for example "non_profit".
 *   language ('en' | 'fr'): The language of the answer.
 */
export type MatchRequest = {
  province?: string | null
  sector?: string | null
  employees?: string | null
  goal?: string | null
  structure?: string | null
  language: Language
}
