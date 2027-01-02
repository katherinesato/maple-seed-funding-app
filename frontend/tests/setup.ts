// Runs before every test file: adds matchers such as toBeInTheDocument()
// and clears the page after each test, so one test never sees another's screen.
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach } from 'vitest'

afterEach(() => cleanup())
