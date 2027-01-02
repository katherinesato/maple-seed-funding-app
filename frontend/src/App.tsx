import { Navigate, Route, Routes } from 'react-router'
import { MapleSeedClient } from './api/MapleSeedClient.ts'
import SiteLayout from './components/SiteLayout.tsx'
import type { Language } from './Language.ts'
import About from './pages/About.tsx'
import FindMySupport from './pages/FindMySupport.tsx'
import Home from './pages/Home.tsx'
import ProgramDetails from './pages/ProgramDetails.tsx'
import Search from './pages/Search.tsx'

/** What App receives from main.tsx: nothing in the site, a fake client in the tests. */
type AppProps = {
  client?: Pick<MapleSeedClient, 'questions' | 'match' | 'programs' | 'program'>
}

/** The one client of the site, made once when the page opens. */
const DEFAULT_CLIENT = new MapleSeedClient()

/** The two languages; the French pages live under /fr. */
const LANGUAGES: Language[] = ['en', 'fr']

/**
 * The whole site: which page each address shows (React Router).
 *
 * Like the routes of MapleSeedApi in the back end, but for pages: "/" is
 * Home, "/search" is Search, "/find-my-support", "/programs/:slug" and
 * "/about", and the same addresses under "/fr" in French. Every page sits
 * inside SiteLayout, which draws the header and the footer. The client is
 * received as a prop (dependency injection), so the tests pass a fake one.
 *
 * Args:
 *   props (AppProps): The door to the API; the real one when left out.
 *
 * Returns:
 *   JSX.Element: The page of the current address, for example the Search
 *   page in French for "/fr/search".
 */
export default function App({ client = DEFAULT_CLIENT }: AppProps) {
  return (
    <Routes>
      {LANGUAGES.map((language) => (
        <Route key={language} path={language === 'fr' ? '/fr' : '/'} element={<SiteLayout language={language} />}>
          <Route index element={<Home language={language} />} />
          <Route path="search" element={<Search client={client} language={language} />} />
          <Route path="find-my-support" element={<FindMySupport client={client} language={language} />} />
          <Route path="programs/:slug" element={<ProgramDetails client={client} language={language} />} />
          <Route path="about" element={<About language={language} />} />
          <Route path="*" element={<Navigate to={language === 'fr' ? '/fr' : '/'} replace />} />
        </Route>
      ))}
    </Routes>
  )
}
