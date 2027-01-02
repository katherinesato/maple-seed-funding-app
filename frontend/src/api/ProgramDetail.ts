import type { ProgramCriterion } from './ProgramCriterion.ts'
import type { ProgramStatus } from './ProgramStatus.ts'
import type { ProviderLevel } from './ProviderLevel.ts'
import type { SupportType } from './SupportType.ts'

/**
 * One program, as GET /programs/{slug} sends it.
 *
 * It mirrors the Python DTO api/program_detail.py.
 *
 * Attributes:
 *   slug (string): The program's name in the address of its page.
 *   title (string): The program's title.
 *   summary (string): One sentence about the program.
 *   description (string): The longer description.
 *   provider (string): The name of the entity that offers the program.
 *   provider_level (ProviderLevel): Federal, provincial and so on.
 *   support_type (SupportType): The kind of support.
 *   status (ProgramStatus): Listed, Needs review or Active.
 *   official_url (string | null): The official page, or null.
 *   max_amount_cad (number | null): The largest amount, or null.
 *   regions (string[]): The names of the regions where it applies.
 *   last_checked_on (string | null): When a curator last checked the rules,
 *     for example "2026-12-28".
 *   criteria (ProgramCriterion[]): The rules, in order.
 */
export type ProgramDetail = {
  slug: string
  title: string
  summary: string
  description: string
  provider: string
  provider_level: ProviderLevel
  support_type: SupportType
  status: ProgramStatus
  official_url: string | null
  max_amount_cad: number | null
  regions: string[]
  last_checked_on: string | null
  criteria: ProgramCriterion[]
}
