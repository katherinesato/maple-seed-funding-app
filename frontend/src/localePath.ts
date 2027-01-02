import type { Language } from './Language.ts'

/**
 * The address of a page in one language: the French pages live under /fr.
 *
 * Args:
 *   language (Language): The language of the page.
 *   path (string): The English address, starting with "/".
 *
 * Returns:
 *   string: For example "/fr/search" for ("fr", "/search"), "/fr" for
 *   ("fr", "/") and "/search" for ("en", "/search").
 */
export function localePath(language: Language, path: string): string {
  if (language === 'en') return path
  return path === '/' ? '/fr' : `/fr${path}`
}

/**
 * The same page in the other language, for the FR / EN link of the header.
 *
 * Args:
 *   pathname (string): The address shown now, for example "/fr/about".
 *
 * Returns:
 *   string: For example "/about" for "/fr/about", and "/fr/about" for
 *   "/about".
 */
export function otherLanguagePath(pathname: string): string {
  if (pathname === '/fr') return '/'
  if (pathname.startsWith('/fr/')) return pathname.slice(3)
  return localePath('fr', pathname)
}
