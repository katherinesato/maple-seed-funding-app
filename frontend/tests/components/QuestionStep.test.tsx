import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'
import type { Question } from '../../src/api/Question.ts'
import QuestionStep from '../../src/components/QuestionStep.tsx'
import { SCREEN_LABELS } from '../../src/ScreenLabels.ts'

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

function draw(answer: string | null | undefined, onAnswer = vi.fn()) {
  render(
    <QuestionStep
      question={EMPLOYEES}
      position={3}
      total={5}
      answer={answer}
      notSureLabel="I'm not sure"
      labels={SCREEN_LABELS.en}
      onAnswer={onAnswer}
    />,
  )
  return onAnswer
}

describe('QuestionStep', () => {
  test('shows the counter, the question and its help line', () => {
    draw(undefined)
    expect(screen.getByText('Question 3 of 5')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How many employees do you have?' })).toBeInTheDocument()
    expect(screen.getByText('Include full-time and part-time staff.')).toBeInTheDocument()
  })

  test('offers every option and then I am not sure', () => {
    draw(undefined)
    const labels = screen.getAllByRole('radio').map((radio) => radio.parentElement?.textContent)
    expect(labels).toEqual(['1 to 9', '10 to 49', "I'm not sure"])
  })

  test('tells the page the code of the option clicked', async () => {
    const onAnswer = draw(undefined)
    await userEvent.click(screen.getByLabelText('10 to 49'))
    expect(onAnswer).toHaveBeenCalledWith('small')
  })

  test('sends null when the person is not sure', async () => {
    const onAnswer = draw(undefined)
    await userEvent.click(screen.getByLabelText("I'm not sure"))
    expect(onAnswer).toHaveBeenCalledWith(null)
  })

  test('marks the answer already chosen', () => {
    draw('micro')
    expect(screen.getByLabelText('1 to 9')).toBeChecked()
    expect(screen.getByLabelText("I'm not sure")).not.toBeChecked()
  })

  test('marks I am not sure when the answer is null', () => {
    draw(null)
    expect(screen.getByLabelText("I'm not sure")).toBeChecked()
  })

  test('nothing is marked before the first answer', () => {
    draw(undefined)
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toBeChecked()
    }
  })

  test('explains why the site asks', () => {
    draw(undefined)
    expect(screen.getByText('Why we ask.')).toBeInTheDocument()
    expect(screen.getByText('Eligibility is often based on business size.')).toBeInTheDocument()
  })

  test('uses the words of the page language', () => {
    render(
      <QuestionStep
        question={EMPLOYEES}
        position={1}
        total={5}
        answer={undefined}
        notSureLabel="Je ne suis pas s\u00fbr(e)"
        labels={SCREEN_LABELS.fr}
        onAnswer={vi.fn()}
      />,
    )
    expect(screen.getByText('Question 1 sur 5')).toBeInTheDocument()
    expect(screen.getByText('Pourquoi nous demandons.')).toBeInTheDocument()
  })
})
