import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import ResultGroup from '../../src/components/ResultGroup.tsx'
import { FIND_MY_SUPPORT_LABELS } from '../../src/labels/FindMySupportLabels.ts'
import { CSBFP, IRAP } from './fixtures.ts'

const EN = FIND_MY_SUPPORT_LABELS.en

describe('ResultGroup', () => {
  test('shows the title with the count, the line under it and the cards', () => {
    render(<ResultGroup level="match" programs={[IRAP]} labels={EN} />)
    expect(screen.getByRole('heading', { name: 'Matches the published criteria (1)' })).toBeInTheDocument()
    expect(screen.getByText('Every criterion we checked fits your answers.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: IRAP.title })).toBeInTheDocument()
  })

  test('says when a group is empty', () => {
    render(<ResultGroup level="maybe" programs={[]} labels={EN} />)
    expect(screen.getByText('This group is empty for now.')).toBeInTheDocument()
  })

  test('the not a match group opens with Show why and closes with Hide', async () => {
    render(<ResultGroup level="not_a_match" programs={[CSBFP]} labels={EN} />)
    expect(screen.queryByRole('heading', { name: CSBFP.title })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Show why' }))
    expect(screen.getByRole('heading', { name: CSBFP.title })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Hide' }))
    expect(screen.queryByRole('heading', { name: CSBFP.title })).not.toBeInTheDocument()
  })
})
