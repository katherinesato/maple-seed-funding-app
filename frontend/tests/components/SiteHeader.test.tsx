import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, test } from 'vitest'
import SiteHeader from '../../src/components/SiteHeader.tsx'

function draw(path: string, language: 'en' | 'fr', current: 'search' | 'find-my-support' | 'about' | null) {
  render(
    <MemoryRouter initialEntries={[path]}>
      <SiteHeader language={language} current={current} />
    </MemoryRouter>,
  )
}

describe('SiteHeader', () => {
  test('shows the notice, the logo and the menu, with the current page marked', () => {
    draw('/search', 'en', 'search')
    expect(screen.getByText('Independent learning project, separate from the Government of Canada.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Maple Seed Funding Guide' })).toHaveAttribute('href', '/')
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current')
  })

  test('FR leads to the same page in French, and EN back', () => {
    draw('/about', 'en', 'about')
    expect(screen.getByRole('link', { name: 'FR' })).toHaveAttribute('href', '/fr/about')
    draw('/fr/about', 'fr', 'about')
    expect(screen.getByRole('link', { name: 'EN' })).toHaveAttribute('href', '/about')
    expect(screen.getByRole('link', { name: 'Trouver mon aide' })).toHaveAttribute('href', '/fr/find-my-support')
  })

  test('has no Log in button until there are accounts', () => {
    draw('/', 'en', null)
    expect(screen.queryByText('Log in')).not.toBeInTheDocument()
  })
})
