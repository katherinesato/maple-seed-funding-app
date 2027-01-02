import { useEffect, useState } from 'react'
import { MapleSeedClient } from './api/MapleSeedClient.ts'
import FindMySupport from './pages/FindMySupport.tsx'
import { SCREEN_LABELS } from './ScreenLabels.ts'

/** What App receives from main.tsx: nothing in the site, a fake client in the tests. */
type AppProps = {
  client?: Pick<MapleSeedClient, 'questions' | 'match'>
}

/** The one client of the site, made once when the page opens. */
const DEFAULT_CLIENT = new MapleSeedClient()

/**
 * The page of the site: the header with the EN/FR switch and the current screen.
 *
 * It keeps the language and passes it, with the words of that language, to
 * the screen below it. For MVP 1 the screen is Find My Support; Search and
 * Program details arrive in step 6.5.
 *
 * Args:
 *   client (Pick<MapleSeedClient, 'questions' | 'match'>): The door to the
 *     API; the real MapleSeedClient when left out, a fake one in the tests.
 *
 * Returns:
 *   JSX.Element: For example the header "Maple Seed | Funding Guide · FR"
 *   and the first question of Find My Support.
 */
export default function App({ client = DEFAULT_CLIENT }: AppProps) {
  const [language, setLanguage] = useState<'en' | 'fr'>('en')
  const labels = SCREEN_LABELS[language]

  // Tell the browser and screen readers the language of the page.
  useEffect(() => {
    document.documentElement.lang = language
  }, [language])

  return (
    <>
      <header className="site-header">
        <span className="brand">Maple Seed</span>
        <span className="brand-divider" aria-hidden="true" />
        <span className="brand-sub">{labels.brandSub}</span>
        <button
          type="button"
          className="language-switch"
          aria-label={labels.otherLanguageName}
          onClick={() => setLanguage(language === 'en' ? 'fr' : 'en')}
        >
          {labels.otherLanguage}
        </button>
      </header>
      <main className="page">
        <FindMySupport client={client} language={language} labels={labels} />
      </main>
    </>
  )
}
