import { describe, expect, test } from 'vitest'
import { localePath, otherLanguagePath } from '../src/localePath.ts'

describe('localePath', () => {
  test('French pages live under /fr', () => {
    expect(localePath('en', '/search')).toBe('/search')
    expect(localePath('fr', '/search')).toBe('/fr/search')
    expect(localePath('fr', '/')).toBe('/fr')
  })

  test('the other language of a page is the same page', () => {
    expect(otherLanguagePath('/about')).toBe('/fr/about')
    expect(otherLanguagePath('/fr/about')).toBe('/about')
    expect(otherLanguagePath('/fr')).toBe('/')
    expect(otherLanguagePath('/')).toBe('/fr')
  })
})
