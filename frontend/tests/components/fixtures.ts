// Example answers shared by the tests, shaped like POST /match, GET /programs
// and GET /programs/{slug}.
import type { ProgramDetail } from '../../src/api/ProgramDetail.ts'
import type { ProgramMatch } from '../../src/api/ProgramMatch.ts'
import type { ProgramSummary } from '../../src/api/ProgramSummary.ts'

export const IRAP: ProgramMatch = {
  slug: 'nrc-irap-financial-assistance',
  title: 'IRAP financial assistance',
  summary: 'Advice and funding for innovative small businesses.',
  provider: 'National Research Council Canada',
  provider_level: 'federal',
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
  provider_level: 'unknown',
  official_url: null,
  level: 'not_a_match',
  criteria: [{ position: 1, verdict: 'does_not_fit', explanation: 'Revenue up to $10 million.', source_url: null }],
  confirm_before_applying: [],
}

export const IRAP_SUMMARY: ProgramSummary = {
  slug: 'nrc-irap-financial-assistance',
  title: 'NRC IRAP Financial Assistance',
  summary: 'Funding for innovation projects.',
  provider: 'National Research Council Canada',
  provider_level: 'federal',
  support_type: 'grants_and_funding',
  status: 'active',
  official_url: 'https://nrc.canada.ca/en/irap',
  max_amount_cad: 1000000,
  regions: ['All of Canada'],
}

export const LISTED_SUMMARY: ProgramSummary = {
  slug: 'alliance-grants',
  title: 'Alliance grants',
  summary: 'Partnering support for R&D projects',
  provider: 'A council',
  provider_level: 'unknown',
  support_type: 'partnerships_and_collaboration',
  status: 'listed',
  official_url: null,
  max_amount_cad: null,
  regions: ['Alberta', 'Quebec'],
}

export const IRAP_DETAIL: ProgramDetail = {
  slug: 'nrc-irap-financial-assistance',
  title: 'NRC IRAP Financial Assistance',
  summary: 'Funding for innovation projects.',
  description: 'Get a non-repayable contribution.',
  provider: 'National Research Council Canada',
  provider_level: 'federal',
  support_type: 'grants_and_funding',
  status: 'active',
  official_url: 'https://nrc.canada.ca/en/irap',
  max_amount_cad: 1000000,
  regions: ['All of Canada'],
  last_checked_on: '2026-12-28',
  criteria: [
    { position: 1, explanation: 'Your business must be incorporated.', source_url: null },
    { position: 2, explanation: 'Your business has up to 500 employees.', source_url: null },
  ],
}
