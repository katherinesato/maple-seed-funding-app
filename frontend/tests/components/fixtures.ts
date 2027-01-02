// Example results shared by the component tests, shaped like POST /match.
import type { ProgramMatch } from '../../src/api/ProgramMatch.ts'

export const IRAP: ProgramMatch = {
  slug: 'nrc-irap-financial-assistance',
  title: 'IRAP financial assistance',
  summary: 'Advice and funding for innovative small businesses.',
  provider: 'National Research Council Canada',
  official_url: 'https://nrc.canada.ca/en/support-technology-innovation',
  level: 'match',
  criteria: [
    { position: 1, verdict: 'fits', explanation: 'Offered across Canada.', source_url: 'https://nrc.canada.ca/irap' },
    { position: 2, verdict: 'to_confirm', explanation: 'Up to 499 employees.', source_url: null },
    { position: 3, verdict: 'does_not_fit', explanation: 'For-profit businesses only.', source_url: null },
  ],
  confirm_before_applying: [
    { position: 5, verdict: 'confirm_before_applying', explanation: 'An advisor assesses the project.', source_url: null },
  ],
}

export const CSBFP: ProgramMatch = {
  slug: 'csbfp',
  title: 'Canada Small Business Financing Program',
  summary: 'Loans through your bank.',
  provider: 'Innovation, Science and Economic Development Canada',
  official_url: null,
  level: 'not_a_match',
  criteria: [{ position: 1, verdict: 'does_not_fit', explanation: 'Revenue up to $10 million.', source_url: null }],
  confirm_before_applying: [],
}
