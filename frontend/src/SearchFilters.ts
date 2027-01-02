import type { ProgramQuery } from './api/ProgramQuery.ts'
import type { ProviderLevel } from './api/ProviderLevel.ts'
import type { SupportType } from './api/SupportType.ts'
import type { Language } from './Language.ts'
import type { OfferedBy } from './labels/SearchLabels.ts'

/**
 * The filters ticked on the Search page, kept in the address (for example
 * /search?region=AB&type=tax_credits), so a search can be shared as a link
 * and the browser's Back button works.
 *
 * Attributes:
 *   offeredBy (OfferedBy[]): The "Offered by" options ticked.
 *   supportTypes (SupportType[]): The "Type of support" options ticked.
 *   regions (string[]): The region codes ticked, for example ["AB", "CA"].
 *   text (string): The words in the search box.
 *   reviewedOnly (boolean): Whether "Show only reviewed programs" is on.
 */
export type SearchFilters = {
  offeredBy: OfferedBy[]
  supportTypes: SupportType[]
  regions: string[]
  text: string
  reviewedOnly: boolean
}

/** The levels of the API behind each "Offered by" option. */
const LEVELS: Record<OfferedBy, ProviderLevel[]> = {
  federal: ['federal'],
  provincial_or_territorial: ['provincial', 'territorial'],
  non_profit: ['non_profit'],
}

/**
 * Read the filters from the address.
 *
 * Args:
 *   params (URLSearchParams): The part after "?", for example
 *     "region=AB&reviewed=1".
 *
 * Returns:
 *   SearchFilters: For example { regions: ["AB"], reviewedOnly: true } and
 *   the other filters empty.
 */
export function readFilters(params: URLSearchParams): SearchFilters {
  return {
    offeredBy: params.getAll('offered_by') as OfferedBy[],
    supportTypes: params.getAll('type') as SupportType[],
    regions: params.getAll('region'),
    text: params.get('text') ?? '',
    reviewedOnly: params.get('reviewed') === '1',
  }
}

/**
 * Write the filters in the address, leaving out the empty ones.
 *
 * Args:
 *   filters (SearchFilters): The filters ticked.
 *
 * Returns:
 *   URLSearchParams: For example "region=AB&reviewed=1".
 */
export function writeFilters(filters: SearchFilters): URLSearchParams {
  const params = new URLSearchParams()
  for (const value of filters.offeredBy) params.append('offered_by', value)
  for (const value of filters.supportTypes) params.append('type', value)
  for (const value of filters.regions) params.append('region', value)
  if (filters.text.trim()) params.set('text', filters.text.trim())
  if (filters.reviewedOnly) params.set('reviewed', '1')
  return params
}

/**
 * Turn the filters into the query of GET /programs.
 *
 * Args:
 *   filters (SearchFilters): The filters ticked.
 *   language (Language): The language of the page.
 *   offset (number): How many programs were already shown.
 *   limit (number): How many programs to ask for.
 *
 * Returns:
 *   ProgramQuery: For example provider_level ["provincial", "territorial"]
 *   for the option "Provincial or territorial government".
 */
export function toQuery(filters: SearchFilters, language: Language, offset: number, limit: number): ProgramQuery {
  return {
    region: filters.regions,
    provider_level: filters.offeredBy.flatMap((option) => LEVELS[option]),
    support_type: filters.supportTypes,
    text: filters.text,
    reviewed_only: filters.reviewedOnly,
    language,
    limit,
    offset,
  }
}

/** No filter ticked. */
export const NO_FILTERS: SearchFilters = { offeredBy: [], supportTypes: [], regions: [], text: '', reviewedOnly: false }
