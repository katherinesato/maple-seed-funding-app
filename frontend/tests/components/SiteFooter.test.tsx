import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import SiteFooter from '../../src/components/SiteFooter.tsx'

describe('SiteFooter', () => {
  test('shows the credit of the data and the disclaimer, in both languages', () => {
    render(<SiteFooter language="en" />)
    expect(screen.getByText(/Open Government Licence/)).toBeInTheDocument()
    expect(screen.getByText('Independent, non-commercial learning project.')).toBeInTheDocument()
    render(<SiteFooter language="fr" />)
    expect(screen.getByText(/Licence du gouvernement ouvert/)).toBeInTheDocument()
  })
})
