import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, test } from 'vitest'
import ProgramCard from '../../src/components/ProgramCard.tsx'
import { SEARCH_LABELS } from '../../src/labels/SearchLabels.ts'
import { IRAP_SUMMARY, LISTED_SUMMARY } from './fixtures.ts'

function draw(program = IRAP_SUMMARY, language: 'en' | 'fr' = 'en') {
  render(
    <MemoryRouter>
      <ProgramCard program={program} language={language} labels={SEARCH_LABELS[language]} />
    </MemoryRouter>,
  )
}

describe('ProgramCard', () => {
  test('shows the entity, the title, the summary, the tags and National', () => {
    draw()
    expect(screen.getByText('Federal government')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: IRAP_SUMMARY.title })).toBeInTheDocument()
    expect(screen.getByText(IRAP_SUMMARY.summary)).toBeInTheDocument()
    expect(screen.getByText('Up to $1M')).toBeInTheDocument()
    expect(screen.getByText('Grants and funding')).toBeInTheDocument()
    expect(screen.getByText('National')).toBeInTheDocument()
    expect(screen.queryByText('Criteria not yet reviewed')).not.toBeInTheDocument()
  })

  test('links to the program page, under /fr in French', () => {
    draw(IRAP_SUMMARY, 'fr')
    expect(screen.getByRole('link', { name: /Voir les d\u00e9tails/ })).toHaveAttribute('href', `/fr/programs/${IRAP_SUMMARY.slug}`)
    expect(screen.getByText("Jusqu'\u00e0 1 M$")).toBeInTheDocument()
  })

  test('a program not reviewed says so, and an unknown entity has no tag', () => {
    draw(LISTED_SUMMARY)
    expect(screen.getByText('Criteria not yet reviewed')).toBeInTheDocument()
    expect(screen.getByText('Alberta, Quebec')).toBeInTheDocument()
    expect(screen.queryByText(/government/)).not.toBeInTheDocument()
  })
})
