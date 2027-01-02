/**
 * One rule of a program with its verdict, as POST /match sends it.
 *
 * It mirrors the Python DTO api/criterion_verdict.py.
 *
 * Attributes:
 *   position (number): The place of the rule in the program, from 1.
 *   verdict ('fits' | 'to_confirm' | 'does_not_fit' |
 *     'confirm_before_applying'): What the engine decided for this rule.
 *   explanation (string): The rule in plain words, in the language asked for.
 *   source_url (string | null): The official page the rule comes from.
 */
export type CriterionVerdict = {
  position: number
  verdict: 'fits' | 'to_confirm' | 'does_not_fit' | 'confirm_before_applying'
  explanation: string
  source_url: string | null
}
