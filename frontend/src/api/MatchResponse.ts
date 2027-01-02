import type { ProgramMatch } from './ProgramMatch.ts'

/**
 * The JSON that POST /match sends back.
 *
 * It mirrors the Python DTO api/match_response.py.
 *
 * Attributes:
 *   results (ProgramMatch[]): One result per Active program, Match first.
 */
export type MatchResponse = {
  results: ProgramMatch[]
}
