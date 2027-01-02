import { screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import { renderPage } from '../renderPage.tsx'

describe('Home', () => {
  test('shows the promise and the two ways in', () => {
    renderPage('/')
    expect(screen.getByRole('heading', { level: 1, name: 'Find the support your business qualifies for, and understand why.' })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Find my support' })[0]).toHaveAttribute('href', '/find-my-support')
    expect(screen.getByRole('link', { name: 'Browse all programs' })).toHaveAttribute('href', '/search')
  })

  test('shows the chosen photos, each described for screen readers', () => {
    renderPage('/')
    const main = screen.getByRole('img', { name: 'A business owner at work at her desk, surrounded by craft supplies' })
    expect(main).toHaveAttribute('src', '/photos/home-main.jpg')
    expect(screen.getAllByRole('img').filter((img) => img.getAttribute('src')?.startsWith('/photos/'))).toHaveLength(5)
  })

  test('has its own footer, in French under /fr', () => {
    renderPage('/fr')
    expect(screen.getByRole('link', { name: '\u00c0 propos du projet' })).toHaveAttribute('href', '/fr/about')
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/')
  })
})
