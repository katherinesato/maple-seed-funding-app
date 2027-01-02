/**
 * One published rule of a program, as its page shows it.
 *
 * It mirrors the Python DTO api/program_criterion.py.
 *
 * Attributes:
 *   position (number): Order of the rule on the page, from 1.
 *   explanation (string): The rule in plain words.
 *   source_url (string | null): The official page the rule comes from.
 */
export type ProgramCriterion = {
  position: number
  explanation: string
  source_url: string | null
}
