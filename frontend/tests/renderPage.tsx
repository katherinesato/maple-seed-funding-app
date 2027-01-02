// Draws the whole site at one address, with a fake client, for the page tests.
import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from '../src/App.tsx'
import { fakeClient } from './fakeClient.ts'

export function renderPage(path: string, options: Parameters<typeof fakeClient>[0] = {}) {
  const fake = fakeClient(options)
  render(
    <MemoryRouter initialEntries={[path]}>
      <App client={fake.client} />
    </MemoryRouter>,
  )
  return fake
}
