import type { CriterionVerdict } from './CriterionVerdict.ts'
import type { ProviderLevel } from './ProviderLevel.ts'

/**
 * One program in the answer of POST /match.
 *
 * It mirrors the Python DTO api/program_match.py.
 *
 * Attributes:
 *   slug (string): The program's name in the address of its page.
 *   title (string): The program's title, in the language asked for.
 *   summary (string): One sentence about the program.
 *   provider (string): The name of the entity that offers the program.
 *   provider_level (ProviderLevel): Federal, provincial and so on.
 *   official_url (string | null): The official page, or null.
 *   level ('match' | 'maybe' | 'not_a_match'): The group of the result.
 *   criteria (CriterionVerdict[]): The rules the questionnaire assessed.
 *   confirm_before_applying (CriterionVerdict[]): The rules the person must
 *     check on the official page before applying.
 */
export type ProgramMatch = {
  slug: string
  title: string
  summary: string
  provider: string
  provider_level: ProviderLevel
  official_url: string | null
  level: 'match' | 'maybe' | 'not_a_match'
  criteria: CriterionVerdict[]
  confirm_before_applying: CriterionVerdict[]
}
