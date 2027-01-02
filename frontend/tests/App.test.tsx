import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'
import App from '../src/App.tsx'

const answer = (ok: boolean) => async () => new Response('{"status":"ok"}', { status: ok ? 200 : 502 })

describe('App', () => {
  test('shows the name of the site', () => {
    render(<App fetchFn={answer(true)} />)
    expect(screen.getByText('Maple Seed')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Find My Support' })).toBeInTheDocument()
  })

  test('says the API is running when /api/health answers', async () => {
    render(<App fetchFn={answer(true)} />)
    expect(await screen.findByText('The API is running.')).toBeInTheDocument()
  })

  test('asks for the API at /api/health, through the proxy', async () => {
    const asked: string[] = []
    const fetchFn = async (url: string | URL | Request) => {
      asked.push(String(url))
      return new Response('{"status":"ok"}')
    }
    render(<App fetchFn={fetchFn as typeof fetch} />)
    await screen.findByText('The API is running.')
    expect(asked).toEqual(['/api/health'])
  })

  test('says the API is not running when the request fails', async () => {
    const fail = async () => {
      throw new TypeError('Failed to fetch')
    }
    render(<App fetchFn={fail} />)
    expect(await screen.findByText(/The API is not running/)).toBeInTheDocument()
  })

  test('says the API is not running when it answers with an error', async () => {
    render(<App fetchFn={answer(false)} />)
    expect(await screen.findByText(/The API is not running/)).toBeInTheDocument()
  })
})
