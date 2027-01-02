import type { ProgramSummary } from './ProgramSummary.ts'

/**
 * One page of search results, as GET /programs sends it.
 *
 * It mirrors the Python DTO api/program_list_response.py.
 *
 * Attributes:
 *   total (number): How many programs passed the filters, on every page.
 *   results (ProgramSummary[]): The programs of this page, in order.
 */
export type ProgramListResponse = {
  total: number
  results: ProgramSummary[]
}
