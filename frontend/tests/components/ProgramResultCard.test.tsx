import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import ProgramResultCard from '../../src/components/ProgramResultCard.tsx'
import { FIND_MY_SUPPORT_LABELS } from '../../src/labels/FindMySupportLabels.ts'
import { CSBFP, IRAP } from './fixtures.ts'

const EN = FIND_MY_SUPPORT_LABELS.en

describe('ProgramResultCard', () => {
  test('shows the tags, the name and the entity', () => {
    render(<ProgramResultCard program={IRAP} labels={EN} />)
    expect(screen.getByText('Federal government')).toBeInTheDocument()
    expect(screen.getByText('Matches criteria')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'IRAP financial assistance' })).toBeInTheDocument()
    expect(screen.getByText('National Research Council Canada')).toBeInTheDocument()
  })

  test('lists every rule, the ones to confirm before applying last', () => {
    render(<ProgramResultCard program={IRAP} labels={EN} />)
    const lines = screen.getAllByRole('listitem').map((li) => li.textContent)
    expect(lines).toEqual([
      '\u2713Offered across Canada.',
      '?Up to 499 employees.',
      '\u2013For-profit businesses only.',
      '?An advisor assesses the project.',
    ])
  })

  test('links to the official site in a new tab', () => {
    render(<ProgramResultCard program={IRAP} labels={EN} />)
    const link = screen.getByRole('link', { name: 'Official site' })
    expect(link).toHaveAttribute('href', IRAP.official_url)
    expect(link).toHaveAttribute('target', '_blank')
  })

  test('an unknown entity has no tag and no link is drawn without an address', () => {
    render(<ProgramResultCard program={CSBFP} labels={EN} />)
    expect(screen.getByText('Probably not a match')).toBeInTheDocument()
    expect(screen.queryByText('Federal government')).not.toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })
})
