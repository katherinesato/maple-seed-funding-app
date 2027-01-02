import type { Language } from '../Language.ts'
import type { ProviderLevel } from './ProviderLevel.ts'
import type { SupportType } from './SupportType.ts'

/**
 * The filters of one search, as GET /programs receives them in the address.
 *
 * It mirrors the Python DTO api/program_query.py; each list becomes one
 * parameter per value, for example ?region=AB&region=CA.
 *
 * Attributes:
 *   region (string[]): Region codes, for example ["AB", "CA"].
 *   provider_level (ProviderLevel[]): The kinds of entity wanted.
 *   support_type (SupportType[]): The kinds of support wanted.
 *   text (string): Words to look for in the title and summary.
 *   reviewed_only (boolean): Only programs whose criteria were checked.
 *   language (Language): The language of the answer.
 *   limit (number): How many programs per page, from 1 to 100.
 *   offset (number): How many programs to skip.
 */
export type ProgramQuery = {
  region: string[]
  provider_level: ProviderLevel[]
  support_type: SupportType[]
  text: string
  reviewed_only: boolean
  language: Language
  limit: number
  offset: number
}
