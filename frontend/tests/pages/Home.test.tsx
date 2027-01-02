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

  test('keeps the photo spaces with their text until the photos are chosen', () => {
    renderPage('/')
    expect(screen.getByText('Photo: a small business owner at work in their own shop')).toBeInTheDocument()
  })

  test('has its own footer, in French under /fr', () => {
    renderPage('/fr')
    expect(screen.getByRole('link', { name: '\u00c0 propos du projet' })).toHaveAttribute('href', '/fr/about')
    expect(screen.getByRole('link', { name: 'English' })).toHaveAttribute('href', '/')
  })
})
