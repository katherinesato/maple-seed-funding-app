import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import ApplyChecklist from '../../src/components/ApplyChecklist.tsx'
import { FIND_MY_SUPPORT_LABELS } from '../../src/labels/FindMySupportLabels.ts'

describe('ApplyChecklist', () => {
  test('lists the five things to prepare, none ticked', () => {
    render(<ApplyChecklist labels={FIND_MY_SUPPORT_LABELS.en} />)
    expect(screen.getByRole('heading', { name: 'Before you apply' })).toBeInTheDocument()
    const boxes = screen.getAllByRole('checkbox')
    expect(boxes).toHaveLength(5)
    for (const box of boxes) expect(box).toHaveAttribute('aria-checked', 'false')
  })

  test('a click ticks an item and a second click unticks it', async () => {
    render(<ApplyChecklist labels={FIND_MY_SUPPORT_LABELS.en} />)
    const first = screen.getAllByRole('checkbox')[0]
    await userEvent.click(first)
    expect(first).toHaveAttribute('aria-checked', 'true')
    await userEvent.click(first)
    expect(first).toHaveAttribute('aria-checked', 'false')
  })
})
