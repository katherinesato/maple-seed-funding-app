import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import FindMySupport from '../../src/pages/FindMySupport.tsx'
import { SCREEN_LABELS } from '../../src/ScreenLabels.ts'
import { fakeClient } from '../fakeClient.ts'

function draw(options: Parameters<typeof fakeClient>[0] = {}, language: 'en' | 'fr' = 'en') {
  const fake = fakeClient(options)
  const view = render(<FindMySupport client={fake.client} language={language} labels={SCREEN_LABELS[language]} />)
  return { ...fake, view }
}

async function answerBoth() {
  await userEvent.click(await screen.findByLabelText('Ontario'))
  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  await userEvent.click(screen.getByLabelText("I'm not sure"))
}

describe('FindMySupport', () => {
  test('shows a message while the questions arrive, then the first question', async () => {
    draw()
    expect(screen.getByText('Loading the questions\u2026')).toBeInTheDocument()
    expect(await screen.findByText('Question 1 of 2')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Where is your business based?' })).toBeInTheDocument()
  })

  test('asks for the questions in the page language', async () => {
    const { questionsAsked } = draw({}, 'fr')
    expect(await screen.findByText('Question 1 sur 2')).toBeInTheDocument()
    expect(questionsAsked).toEqual(['fr'])
  })

  test('Next stays off until the question is answered and Back is off on question 1', async () => {
    draw()
    await screen.findByText('Question 1 of 2')
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Back' })).toBeDisabled()
    await userEvent.click(screen.getByLabelText('Ontario'))
    expect(screen.getByRole('button', { name: 'Next' })).toBeEnabled()
  })

  test('Back returns to the previous question and keeps its answer', async () => {
    draw()
    await userEvent.click(await screen.findByLabelText('Ontario'))
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('Question 2 of 2')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Back' }))
    expect(screen.getByLabelText('Ontario')).toBeChecked()
  })

  test('the last question shows See my results and sends the answers with null for not sure', async () => {
    const { matches } = draw()
    await answerBoth()
    await userEvent.click(screen.getByRole('button', { name: 'See my results' }))
    expect(matches).toEqual([{ province: 'ON', employees: null, language: 'en' }])
  })

  test('shows the groups of results', async () => {
    draw()
    await answerBoth()
    await userEvent.click(screen.getByRole('button', { name: 'See my results' }))
    expect(await screen.findByRole('heading', { name: 'Matches the published criteria (1)' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Probably not a match (1)' })).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: /Possible, needs confirming/ })).not.toBeInTheDocument()
  })

  test('says it is checking the rules while the API answers', async () => {
    const fake = fakeClient()
    let answer: (value: { results: [] }) => void = () => {}
    const slow = { ...fake.client, match: () => new Promise<{ results: [] }>((resolve) => (answer = resolve)) }
    render(<FindMySupport client={slow} language="en" labels={SCREEN_LABELS.en} />)
    await answerBoth()
    await userEvent.click(screen.getByRole('button', { name: 'See my results' }))
    expect(screen.getByText('Checking the rules\u2026')).toBeInTheDocument()
    answer({ results: [] })
    expect(await screen.findByRole('button', { name: 'Change my answers' })).toBeInTheDocument()
  })

  test('Change my answers goes back to question 1 with every answer kept', async () => {
    draw()
    await answerBoth()
    await userEvent.click(screen.getByRole('button', { name: 'See my results' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Change my answers' }))
    expect(screen.getByText('Question 1 of 2')).toBeInTheDocument()
    expect(screen.getByLabelText('Ontario')).toBeChecked()
  })

  test('when POST /match fails it says so and keeps the answers', async () => {
    draw({ failMatch: true })
    await answerBoth()
    await userEvent.click(screen.getByRole('button', { name: 'See my results' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not reach the service.')
    expect(screen.getByLabelText("I'm not sure")).toBeChecked()
  })

  test('when the questions cannot be loaded, Try again asks once more', async () => {
    const { questionsAsked } = draw({ failQuestions: 1 })
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not reach the service.')
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Question 1 of 2')).toBeInTheDocument()
    expect(questionsAsked).toEqual(['en', 'en'])
  })

  test('a change of language brings the results again in that language', async () => {
    const fake = fakeClient()
    const { rerender } = render(<FindMySupport client={fake.client} language="en" labels={SCREEN_LABELS.en} />)
    await answerBoth()
    await userEvent.click(screen.getByRole('button', { name: 'See my results' }))
    await screen.findByRole('heading', { name: 'IRAP financial assistance' })
    rerender(<FindMySupport client={fake.client} language="fr" labels={SCREEN_LABELS.fr} />)
    expect(await screen.findByRole('heading', { name: 'Aide financi\u00e8re du PARI' })).toBeInTheDocument()
    expect(fake.matches.map((request) => request.language)).toEqual(['en', 'fr'])
  })
})
