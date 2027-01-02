import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import App from '../src/App.tsx'
import { fakeClient } from './fakeClient.ts'

describe('App', () => {
  test('shows the header and the Find My Support page', async () => {
    render(<App client={fakeClient().client} />)
    expect(screen.getByText('Maple Seed')).toBeInTheDocument()
    expect(screen.getByText('Funding Guide')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Find My Support' })).toBeInTheDocument()
    expect(await screen.findByText('Question 1 of 2')).toBeInTheDocument()
  })

  test('starts in English and offers French', () => {
    render(<App client={fakeClient().client} />)
    expect(screen.getByRole('button', { name: 'Fran\u00e7ais' })).toHaveTextContent('FR')
    expect(document.documentElement.lang).toBe('en')
  })

  test('the switch changes every text and asks for the questions in French', async () => {
    const fake = fakeClient()
    render(<App client={fake.client} />)
    await screen.findByText('Question 1 of 2')
    await userEvent.click(screen.getByRole('button', { name: 'Fran\u00e7ais' }))
    expect(screen.getByText('Guide de financement')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Trouver mon aide' })).toBeInTheDocument()
    expect(await screen.findByText('Question 1 sur 2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'English' })).toHaveTextContent('EN')
    expect(document.documentElement.lang).toBe('fr')
    expect(fake.questionsAsked).toEqual(['en', 'fr'])
  })

  test('the answers stay when the language changes', async () => {
    render(<App client={fakeClient().client} />)
    await userEvent.click(await screen.findByLabelText('Ontario'))
    await userEvent.click(screen.getByRole('button', { name: 'Fran\u00e7ais' }))
    expect(await screen.findByLabelText('Ontario')).toBeChecked()
  })
})
