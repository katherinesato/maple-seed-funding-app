import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import type { Question } from '../../src/api/Question.ts'
import QuestionStep from '../../src/components/QuestionStep.tsx'
import { FIND_MY_SUPPORT_LABELS } from '../../src/labels/FindMySupportLabels.ts'

const EMPLOYEES: Question = {
  key: 'employees',
  text: 'How many employees do you have?',
  help: 'Include full-time and part-time staff.',
  why: 'Eligibility is often based on business size.',
  options: [
    { value: 'micro', label: '1 to 9' },
    { value: 'small', label: '10 to 49' },
  ],
}

function draw(overrides: Partial<React.ComponentProps<typeof QuestionStep>> = {}) {
  const props = {
    question: EMPLOYEES,
    position: 3,
    total: 5,
    stillMatch: '6 of 8 programs still match',
    answer: undefined,
    notSureLabel: null,
    labels: FIND_MY_SUPPORT_LABELS.en,
    onAnswer: vi.fn(),
    onBack: vi.fn(),
    onNext: vi.fn(),
    isLast: false,
    ...overrides,
  }
  render(<QuestionStep {...props} />)
  return props
}

describe('QuestionStep', () => {
  test('shows the counter, the pill, the question and its help line', () => {
    draw()
    expect(screen.getByText('Question 3 of 5')).toBeInTheDocument()
    expect(screen.getByText('6 of 8 programs still match')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How many employees do you have?' })).toBeInTheDocument()
    expect(screen.getByText('Include full-time and part-time staff.')).toBeInTheDocument()
  })

  test('offers the options, and I am not sure only when asked to', () => {
    draw()
    expect(screen.getAllByRole('radio').map((r) => r.textContent)).toEqual(['1 to 9', '10 to 49'])
    draw({ notSureLabel: "I'm not sure" })
    expect(screen.getAllByRole('radio')).toHaveLength(5)
  })

  test('tells the page the code of the option clicked, or null when not sure', async () => {
    const props = draw({ notSureLabel: "I'm not sure" })
    await userEvent.click(screen.getByRole('radio', { name: '10 to 49' }))
    await userEvent.click(screen.getByRole('radio', { name: "I'm not sure" }))
    expect(props.onAnswer).toHaveBeenNthCalledWith(1, 'small')
    expect(props.onAnswer).toHaveBeenNthCalledWith(2, null)
  })

  test('marks the answer chosen, and null as I am not sure', () => {
    draw({ answer: 'micro' })
    expect(screen.getByRole('radio', { name: '1 to 9' })).toHaveAttribute('aria-checked', 'true')
    draw({ answer: null, notSureLabel: 'Not sure' })
    expect(screen.getByRole('radio', { name: 'Not sure' })).toHaveAttribute('aria-checked', 'true')
  })

  test('Next waits for an answer; the last question says See my results', async () => {
    const props = draw()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(props.onBack).toHaveBeenCalled()
    const last = draw({ answer: 'micro', isLast: true })
    await userEvent.click(screen.getByRole('button', { name: 'See my results' }))
    expect(last.onNext).toHaveBeenCalled()
  })

  test('explains why the site asks and that the answers stay in the session', () => {
    draw()
    expect(screen.getByText('Why we ask.')).toBeInTheDocument()
    expect(screen.getByText('Eligibility is often based on business size.')).toBeInTheDocument()
    expect(screen.getByText(FIND_MY_SUPPORT_LABELS.en.sessionNote)).toBeInTheDocument()
  })

  test('has no pill while the count is unknown, and speaks French', () => {
    draw({ stillMatch: null, labels: FIND_MY_SUPPORT_LABELS.fr, position: 1 })
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
    expect(screen.getByText('Question 1 sur 5')).toBeInTheDocument()
    expect(screen.getByText('Pourquoi nous demandons.')).toBeInTheDocument()
  })
})
