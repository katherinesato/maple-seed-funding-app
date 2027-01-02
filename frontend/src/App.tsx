import { useEffect, useState } from 'react'

/** What the screen knows about the API: still asking, running or not reached. */
type ApiStatus = 'checking' | 'running' | 'unreachable'

/**
 * The page of the site: the header and, for now, a check that the API answers.
 *
 * Step 6.1 only proves that the screen reaches the API through the /api
 * proxy. Step 6.4 replaces the check with the Find My Support page and adds
 * the EN/FR switch.
 *
 * Args:
 *   fetchFn (typeof fetch): The function that sends HTTP requests; the
 *     browser's fetch by default, a fake one in the tests (dependency
 *     injection).
 *
 * Returns:
 *   JSX.Element: For example the header and "The API is running." when
 *   GET /api/health answers {"status": "ok"}.
 */
export default function App({ fetchFn = fetch }: { fetchFn?: typeof fetch }) {
  const [status, setStatus] = useState<ApiStatus>('checking')

  useEffect(() => {
    fetchFn('/api/health')
      .then((response) => setStatus(response.ok ? 'running' : 'unreachable'))
      .catch(() => setStatus('unreachable'))
  }, [fetchFn])

  return (
    <>
      <header className="site-header">
        <span className="brand">Maple Seed</span>
        <span className="brand-divider" aria-hidden="true" />
        <span className="brand-sub">Funding Guide</span>
      </header>
      <main className="page">
        <h1>Find My Support</h1>
        <p role="status">
          {status === 'checking' && 'Checking the connection to the API…'}
          {status === 'running' && 'The API is running.'}
          {status === 'unreachable' &&
            'The API is not running. Start it with uvicorn in another terminal.'}
        </p>
      </main>
    </>
  )
}
