import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import FilterGroups from '../../src/components/FilterGroups.tsx'
import { SEARCH_LABELS } from '../../src/labels/SearchLabels.ts'
import { NO_FILTERS } from '../../src/SearchFilters.ts'

describe('FilterGroups', () => {
  test('shows the three groups the data can answer', () => {
    render(<FilterGroups filters={NO_FILTERS} labels={SEARCH_LABELS.en} onChange={vi.fn()} />)
    expect(screen.getByText('Offered by')).toBeInTheDocument()
    expect(screen.getByText('Type of support')).toBeInTheDocument()
    expect(screen.getByText('Province or territory')).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox')).toHaveLength(3 + 9 + 15)
  })

  test('a tick adds the option and a second tick takes it away', async () => {
    const onChange = vi.fn()
    const { rerender } = render(<FilterGroups filters={NO_FILTERS} labels={SEARCH_LABELS.en} onChange={onChange} />)
    await userEvent.click(screen.getByLabelText('Alberta'))
    expect(onChange).toHaveBeenLastCalledWith({ ...NO_FILTERS, regions: ['AB'] })
    rerender(<FilterGroups filters={{ ...NO_FILTERS, regions: ['AB'] }} labels={SEARCH_LABELS.en} onChange={onChange} />)
    expect(screen.getByLabelText('Alberta')).toBeChecked()
    await userEvent.click(screen.getByLabelText('Alberta'))
    expect(onChange).toHaveBeenLastCalledWith(NO_FILTERS)
  })
})
