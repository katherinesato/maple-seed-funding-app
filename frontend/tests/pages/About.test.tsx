import { screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { renderPage } from '../renderPage.tsx'

describe('About', () => {
  test('shows the project, its scope and where the data comes from', () => {
    renderPage('/about')
    expect(screen.getByRole('heading', { level: 1, name: 'About the project' })).toBeInTheDocument()
    expect(screen.getByText('The problem')).toBeInTheDocument()
    expect(screen.getByText('Where the information comes from')).toBeInTheDocument()
  })

  test('the links of the French page go to the French sites', () => {
    renderPage('/fr/about')
    const links = screen.getAllByRole('link').map((a) => a.getAttribute('href'))
    expect(links).toContain('https://ouvert.canada.ca/fr/licence-du-gouvernement-ouvert-canada')
  })

  test('names the author and the current stage, with no placeholder left', () => {
    renderPage('/about')
    expect(screen.getByText('Katherine Borges Sato')).toBeInTheDocument()
    expect(screen.getByText('MVP 1 (first public version)')).toBeInTheDocument()
    expect(screen.queryByText(/\[.*\]/)).not.toBeInTheDocument()
  })

  test('credits the photographers', () => {
    renderPage('/about')
    expect(screen.getByText(/Photos from Unsplash, by GN Group/)).toBeInTheDocument()
  })

  test('says that an official tool exists and how Maple Seed differs', () => {
    renderPage('/about')
    expect(screen.getByText(/An official tool already exists, the Business Benefits Finder/)).toBeInTheDocument()
  })
})
