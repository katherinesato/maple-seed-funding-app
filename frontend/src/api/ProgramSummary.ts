import type { ProgramStatus } from './ProgramStatus.ts'
import type { ProviderLevel } from './ProviderLevel.ts'
import type { SupportType } from './SupportType.ts'

/**
 * One program in the list of GET /programs.
 *
 * It mirrors the Python DTO api/program_summary.py.
 *
 * Attributes:
 *   slug (string): The program's name in the address of its page.
 *   title (string): The program's title.
 *   summary (string): One sentence about the program.
 *   provider (string): The name of the entity that offers the program.
 *   provider_level (ProviderLevel): Federal, provincial and so on.
 *   support_type (SupportType): The kind of support.
 *   status (ProgramStatus): Listed, Needs review or Active.
 *   official_url (string | null): The official page, or null.
 *   max_amount_cad (number | null): The largest amount, or null.
 *   regions (string[]): The names of the regions where it applies.
 */
export type ProgramSummary = {
  slug: string
  title: string
  summary: string
  provider: string
  provider_level: ProviderLevel
  support_type: SupportType
  status: ProgramStatus
  official_url: string | null
  max_amount_cad: number | null
  regions: string[]
}
