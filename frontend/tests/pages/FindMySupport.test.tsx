import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import { renderPage } from '../renderPage.tsx'

async function start(path = '/find-my-support', options = {}) {
  const fake = renderPage(path, options)
  await userEvent.click(screen.getByRole('button', { name: /^(Start|Commencer)/ }))
  return fake
}

async function answerAll() {
  await userEvent.click(await screen.findByRole('radio', { name: 'Ontario' }))
  await userEvent.click(screen.getByRole('button', { name: 'Next' }))
  await userEvent.click(screen.getByRole('radio', { name: 'Incorporated, for-profit' }))
  await userEvent.click(screen.getByRole('button', { name: 'See my results' }))
}

describe('FindMySupport', () => {
  test('opens on the welcome card of the prototype', () => {
    renderPage('/find-my-support')
    expect(screen.getByRole('heading', { name: 'Find the support that fits your business' })).toBeInTheDocument()
    expect(screen.getByText('About 2 minutes, no account needed')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Prefer to browse? Search by filters' })).toHaveAttribute('href', '/search')
  })

  test('Start shows question 1 with the pill of programs that still match', async () => {
    await start()
    expect(await screen.findByText('Question 1 of 2')).toBeInTheDocument()
    expect(await screen.findByText('1 of 2 programs still match')).toBeInTheDocument()
  })

  test('only the structure question offers I am not sure', async () => {
    await start()
    await userEvent.click(await screen.findByRole('radio', { name: 'Ontario' }))
    expect(screen.queryByRole('radio', { name: "I'm not sure" })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByRole('radio', { name: "I'm not sure" })).toBeInTheDocument()
  })

  test('each answer asks POST /match again for the pill', async () => {
    const fake = await start()
    await userEvent.click(await screen.findByRole('radio', { name: 'Ontario' }))
    await waitFor(() => expect(fake.matches.at(-1)).toEqual({ province: 'ON', language: 'en' }))
  })

  test('Back on question 1 returns to the welcome card', async () => {
    await start()
    await userEvent.click(await screen.findByRole('button', { name: 'Back' }))
    expect(screen.getByRole('button', { name: /Start/ })).toBeInTheDocument()
  })

  test('See my results shows the answers, the groups and the checklist', async () => {
    const fake = await start()
    await answerAll()
    expect(await screen.findByRole('heading', { name: 'Your results' })).toBeInTheDocument()
    expect(fake.matches.at(-1)).toEqual({ province: 'ON', structure: 'for_profit_corporation', language: 'en' })
    expect(screen.getByRole('heading', { name: 'Matches the published criteria (1)' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Possible, needs confirming (0)' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Probably not a match (1)' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Before you apply' })).toBeInTheDocument()
    expect(screen.queryByText('Keep these results')).not.toBeInTheDocument()
  })

  test('Edit on an answer goes back to its question, keeping the answers', async () => {
    await start()
    await answerAll()
    await userEvent.click(await screen.findByRole('button', { name: /Ontario/ }))
    expect(screen.getByText('Question 1 of 2')).toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Ontario' })).toHaveAttribute('aria-checked', 'true')
  })

  test('when the API fails, the message offers Try again', async () => {
    await start('/find-my-support', { failMatch: true })
    await answerAll()
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not reach the service.')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  test('the questions are asked again after Try again', async () => {
    const fake = await start('/find-my-support', { failQuestions: 1 })
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }))
    expect(await screen.findByText('Question 1 of 2')).toBeInTheDocument()
    expect(fake.questionsAsked).toHaveLength(2)
  })

  test('FR while the results are open asks for them again in French', async () => {
    await start()
    await answerAll()
    await screen.findByRole('heading', { name: 'Your results' })
    await userEvent.click(screen.getByRole('link', { name: 'FR' }))
    expect(await screen.findByRole('heading', { name: 'Aide financi\u00e8re du PARI' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Vos r\u00e9sultats' })).toBeInTheDocument()
  })

  test('the French page speaks French', async () => {
    await start('/fr/find-my-support')
    expect(await screen.findByText('Question 1 sur 2')).toBeInTheDocument()
  })

  test('Start over forgets the answers and goes back to the welcome card', async () => {
    await start()
    await answerAll()
    await userEvent.click(await screen.findByRole('button', { name: 'Start over' }))
    expect(screen.getByRole('heading', { name: 'Find the support that fits your business' })).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /^Start/ }))
    expect(await screen.findByRole('radio', { name: 'Ontario' })).toHaveAttribute('aria-checked', 'false')
    expect(JSON.parse(window.sessionStorage.getItem('maple-seed.find-my-support') ?? '{}').answers).toEqual({})
  })
})
