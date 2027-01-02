import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, test } from 'vitest'
import HomeFooter from '../../src/components/HomeFooter.tsx'

describe('HomeFooter', () => {
  test('links to About and to the other language', () => {
    render(
      <MemoryRouter>
        <HomeFooter language="en" />
      </MemoryRouter>,
    )
    expect(screen.getByRole('link', { name: 'About the project' })).toHaveAttribute('href', '/about')
    expect(screen.getByRole('link', { name: 'Fran\u00e7ais' })).toHaveAttribute('href', '/fr')
  })
})
