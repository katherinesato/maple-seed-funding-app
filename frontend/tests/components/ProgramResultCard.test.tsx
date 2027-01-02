import { render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import ProgramResultCard from '../../src/components/ProgramResultCard.tsx'
import { SCREEN_LABELS } from '../../src/ScreenLabels.ts'
import { CSBFP, IRAP } from './fixtures.ts'

describe('ProgramResultCard', () => {
  test('shows the title, the provider, the summary and the badge', () => {
    render(<ProgramResultCard program={IRAP} labels={SCREEN_LABELS.en} />)
    expect(screen.getByRole('heading', { name: 'IRAP financial assistance' })).toBeInTheDocument()
    expect(screen.getByText('National Research Council Canada')).toBeInTheDocument()
    expect(screen.getByText('Advice and funding for innovative small businesses.')).toBeInTheDocument()
    expect(screen.getByText('Matches criteria')).toBeInTheDocument()
  })

  test('marks each rule with its verdict', () => {
    render(<ProgramResultCard program={IRAP} labels={SCREEN_LABELS.en} />)
    expect(screen.getByLabelText('Fits')).toHaveTextContent('\u2713')
    expect(screen.getByLabelText('To confirm')).toHaveTextContent('?')
    expect(screen.getByLabelText('Does not fit')).toHaveTextContent('\u2717')
  })

  test('links a rule to the page it comes from', () => {
    render(<ProgramResultCard program={IRAP} labels={SCREEN_LABELS.en} />)
    expect(screen.getByRole('link', { name: 'Source' })).toHaveAttribute('href', 'https://nrc.canada.ca/irap')
  })

  test('lists the rules to confirm before applying apart', () => {
    render(<ProgramResultCard program={IRAP} labels={SCREEN_LABELS.en} />)
    const part = screen.getByRole('heading', { name: 'Confirm before applying' }).closest('section')!
    expect(within(part).getByText(/An advisor assesses the project/)).toBeInTheDocument()
  })

  test('has no confirm before applying part when there is nothing to confirm', () => {
    render(<ProgramResultCard program={CSBFP} labels={SCREEN_LABELS.en} />)
    expect(screen.queryByRole('heading', { name: 'Confirm before applying' })).not.toBeInTheDocument()
  })

  test('opens the official site in a new tab', () => {
    render(<ProgramResultCard program={IRAP} labels={SCREEN_LABELS.en} />)
    const link = screen.getByRole('link', { name: /Official site/ })
    expect(link).toHaveAttribute('href', 'https://nrc.canada.ca/en/support-technology-innovation')
    expect(link).toHaveAttribute('target', '_blank')
  })

  test('shows no official link when the program has none', () => {
    render(<ProgramResultCard program={CSBFP} labels={SCREEN_LABELS.en} />)
    expect(screen.queryByRole('link', { name: /Official site/ })).not.toBeInTheDocument()
  })

  test('uses the words of the page language', () => {
    render(<ProgramResultCard program={IRAP} labels={SCREEN_LABELS.fr} />)
    expect(screen.getByText('Correspond aux crit\u00e8res')).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: '\u00c0 confirmer avant de pr\u00e9senter une demande' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Site officiel/ })).toBeInTheDocument()
  })
})
