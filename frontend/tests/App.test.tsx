import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import { renderPage } from './renderPage.tsx'

describe('App', () => {
  test('each address shows its page inside the header and the footer', () => {
    renderPage('/about')
    expect(screen.getByRole('navigation', { name: 'Main' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 1, name: 'About the project' })).toBeInTheDocument()
    expect(screen.getByText('Independent, non-commercial learning project.')).toBeInTheDocument()
  })

  test('the menu moves between pages without reloading', async () => {
    renderPage('/')
    await userEvent.click(screen.getByRole('link', { name: 'Search' }))
    expect(screen.getByRole('heading', { name: 'Program Directory' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Search' })).toHaveAttribute('aria-current', 'page')
  })

  test('FR opens the same page in French and tells the browser', async () => {
    renderPage('/about')
    await userEvent.click(screen.getByRole('link', { name: 'FR' }))
    expect(screen.getByRole('heading', { level: 1, name: '\u00c0 propos du projet' })).toBeInTheDocument()
    expect(document.documentElement.lang).toBe('fr')
  })

  test('an unknown address goes to Home', () => {
    renderPage('/nowhere')
    expect(screen.getByRole('heading', { level: 1, name: /Find the support your business qualifies for/ })).toBeInTheDocument()
  })
})
