import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import ResultGroup from '../../src/components/ResultGroup.tsx'
import { SCREEN_LABELS } from '../../src/ScreenLabels.ts'
import { CSBFP, IRAP } from './fixtures.ts'

describe('ResultGroup', () => {
  test('shows the title with the number of programs and the description', () => {
    render(<ResultGroup level="match" programs={[IRAP]} labels={SCREEN_LABELS.en} />)
    expect(screen.getByRole('heading', { name: 'Matches the published criteria (1)' })).toBeInTheDocument()
    expect(screen.getByText('Every criterion we checked fits your answers.')).toBeInTheDocument()
  })

  test('draws one card per program', () => {
    render(<ResultGroup level="match" programs={[IRAP, { ...IRAP, slug: 'other', title: 'Other' }]} labels={SCREEN_LABELS.en} />)
    expect(screen.getAllByRole('article')).toHaveLength(2)
  })

  test('draws nothing when the group is empty', () => {
    const { container } = render(<ResultGroup level="maybe" programs={[]} labels={SCREEN_LABELS.en} />)
    expect(container).toBeEmptyDOMElement()
  })

  test('keeps the not a match group closed until the person asks why', async () => {
    render(<ResultGroup level="not_a_match" programs={[CSBFP]} labels={SCREEN_LABELS.en} />)
    expect(screen.getByRole('heading', { name: 'Probably not a match (1)' })).toBeInTheDocument()
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Show why' }))
    expect(screen.getByRole('article')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Hide' }))
    expect(screen.queryByRole('article')).not.toBeInTheDocument()
  })

  test('the match and maybe groups have no button and are always open', () => {
    render(<ResultGroup level="maybe" programs={[{ ...IRAP, level: 'maybe' }]} labels={SCREEN_LABELS.en} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.getByRole('article')).toBeInTheDocument()
  })

  test('uses the words of the page language', () => {
    render(<ResultGroup level="maybe" programs={[{ ...IRAP, level: 'maybe' }]} labels={SCREEN_LABELS.fr} />)
    expect(screen.getByRole('heading', { name: 'Possible, \u00e0 confirmer (1)' })).toBeInTheDocument()
  })
})
