// Runs before every test file: adds matchers such as toBeInTheDocument(),
// clears the page and the tab's storage after each test, so one test never
// sees another's screen, and gives jsdom a scrollTo it does not have.
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeAll } from 'vitest'

beforeAll(() => {
  window.scrollTo = () => {}
})

afterEach(() => {
  cleanup()
  window.sessionStorage.clear()
})
