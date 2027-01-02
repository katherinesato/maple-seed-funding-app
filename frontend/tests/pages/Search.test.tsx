import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'
import { renderPage } from '../renderPage.tsx'

describe('Search', () => {
  test('shows the directory with the count and the cards', async () => {
    const fake = renderPage('/search')
    expect(screen.getByRole('heading', { name: 'Program Directory' })).toBeInTheDocument()
    expect(await screen.findByText('Showing 2 of 3 programs')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'NRC IRAP Financial Assistance' })).toBeInTheDocument()
    expect(fake.searches[0]).toMatchObject({ language: 'en', offset: 0, limit: 24 })
  })

  test('reads the filters from the address', async () => {
    const fake = renderPage('/search?region=AB&offered_by=federal&reviewed=1')
    await screen.findByText('Showing 2 of 3 programs')
    expect(fake.searches[0]).toMatchObject({ region: ['AB'], provider_level: ['federal'], reviewed_only: true })
    expect(screen.getByLabelText('Federal government')).toBeChecked()
    expect(screen.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
  })

  test('a tick asks the API again', async () => {
    const fake = renderPage('/search')
    await screen.findByText('Showing 2 of 3 programs')
    await userEvent.click(screen.getByLabelText('Tax credits'))
    await waitFor(() => expect(fake.searches.at(-1)?.support_type).toEqual(['tax_credits']))
  })

  test('the words of the search box are sent after a short pause', async () => {
    const fake = renderPage('/search')
    await userEvent.type(screen.getByRole('textbox', { name: 'Search programs' }), 'export')
    await waitFor(() => expect(fake.searches.at(-1)?.text).toBe('export'))
  })

  test('Clear filters unticks everything', async () => {
    const fake = renderPage('/search?region=AB')
    await screen.findByText('Showing 2 of 3 programs')
    await userEvent.click(screen.getByRole('button', { name: 'Clear filters' }))
    await waitFor(() => expect(fake.searches.at(-1)?.region).toEqual([]))
  })

  test('Show more programs adds the next page', async () => {
    const fake = renderPage('/search')
    await userEvent.click(await screen.findByRole('button', { name: 'Show more programs' }))
    expect(await screen.findByRole('heading', { name: 'Third program' })).toBeInTheDocument()
    expect(fake.searches.at(-1)?.offset).toBe(2)
    expect(screen.queryByRole('button', { name: 'Show more programs' })).not.toBeInTheDocument()
  })

  test('when the API fails, the page offers Try again', async () => {
    renderPage('/search', { failPrograms: true })
    expect(await screen.findByText('We could not reach the service. Please try again.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  test('the French page speaks French', async () => {
    renderPage('/fr/search')
    expect(await screen.findByText('2 programmes affich\u00e9s sur 3')).toBeInTheDocument()
  })
})
