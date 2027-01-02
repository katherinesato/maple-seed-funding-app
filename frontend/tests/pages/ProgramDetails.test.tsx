import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import { renderPage } from '../renderPage.tsx'

const PAGE = '/programs/nrc-irap-financial-assistance'

describe('ProgramDetails', () => {
  test('shows the program, its facts, its description and its rules', async () => {
    const fake = renderPage(PAGE)
    expect(await screen.findByRole('heading', { level: 1, name: 'NRC IRAP Financial Assistance' })).toBeInTheDocument()
    expect(fake.programsAsked).toEqual(['nrc-irap-financial-assistance:en'])
    expect(screen.getByText('Up to $1M')).toBeInTheDocument()
    expect(screen.getByText('Get a non-repayable contribution.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Who can apply' })).toBeInTheDocument()
    expect(screen.getByText('Your business has up to 500 employees.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Apply on the official website/ })).toHaveAttribute('href', 'https://nrc.canada.ca/en/irap')
  })

  test('the breadcrumb leads back to the directory', async () => {
    renderPage(PAGE)
    expect(await screen.findByRole('link', { name: 'Program Directory' })).toHaveAttribute('href', '/search')
  })

  test('View results opens Search with the filters ticked in the panel', async () => {
    const fake = renderPage(PAGE)
    await screen.findByRole('heading', { level: 1 })
    await userEvent.click(screen.getByLabelText('Quebec'))
    await userEvent.click(screen.getByRole('button', { name: 'View results' }))
    expect(await screen.findByRole('heading', { name: 'Program Directory' })).toBeInTheDocument()
    expect(fake.searches.at(-1)?.region).toEqual(['QC'])
  })

  test('an unknown program says it was not found', async () => {
    renderPage('/programs/nothing', { missing: true })
    expect(await screen.findByRole('alert')).toHaveTextContent('We could not find this program.')
  })

  test('the French page asks for the French texts', async () => {
    const fake = renderPage(`/fr${PAGE}`)
    expect(await screen.findByRole('heading', { level: 1, name: 'Aide financi\u00e8re du PARI CNRC' })).toBeInTheDocument()
    expect(fake.programsAsked).toEqual(['nrc-irap-financial-assistance:fr'])
  })
})
