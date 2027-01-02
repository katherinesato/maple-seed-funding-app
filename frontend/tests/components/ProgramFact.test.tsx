import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import ProgramFact from '../../src/components/ProgramFact.tsx'

describe('ProgramFact', () => {
  test('shows the label over the value', () => {
    render(<ProgramFact label="Maximum amount" value="Up to $1M" />)
    expect(screen.getByText('Maximum amount')).toBeInTheDocument()
    expect(screen.getByText('Up to $1M')).toBeInTheDocument()
  })
})
