import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { MapleSeedClient } from '../api/MapleSeedClient.ts'
import type { ProgramDetail } from '../api/ProgramDetail.ts'
import FilterGroups from '../components/FilterGroups.tsx'
import ProgramFact from '../components/ProgramFact.tsx'
import { PROGRAM_LABELS } from '../labels/ProgramLabels.ts'
import { SEARCH_LABELS } from '../labels/SearchLabels.ts'
import type { Language } from '../Language.ts'
import { localePath } from '../localePath.ts'
import { NO_FILTERS, writeFilters, type SearchFilters } from '../SearchFilters.ts'

/** What ProgramDetails receives from App. */
type ProgramDetailsProps = {
  client: Pick<MapleSeedClient, 'program'>
  language: Language
}

/** What the page knows about the program: nothing yet, the program, or a problem. */
type Loaded = { state: 'loading' } | { state: 'found'; program: ProgramDetail } | { state: 'missing' } | { state: 'failed' }

/** The colours of the tag of each kind of entity, as in the prototype. */
const LEVEL_COLOURS: Record<string, { bg: string; fg: string }> = {
  federal: { bg: '#E1E7F0', fg: '#1F3354' },
  provincial: { bg: '#EFEAF4', fg: '#5B3F8F' },
  territorial: { bg: '#EFEAF4', fg: '#5B3F8F' },
  municipal: { bg: '#EFEAF4', fg: '#5B3F8F' },
  private: { bg: '#E4EEEE', fg: '#2F5E6B' },
  non_profit: { bg: '#F6E9EE', fg: '#8A3A5E' },
}

/**
 * The Program details page, as in the prototype (Programa.dc.html): the
 * "Keep searching" panel, the program card with its tags, the link to the
 * official website and the key facts, then the description and the rules.
 *
 * A container component: it reads the program's name from the address
 * (/programs/:slug) and asks GET /programs/{slug}. Parts of the prototype
 * without data (the "How to apply" steps, the size and "Accepting
 * applications") are left out until the catalogue has them; an unknown
 * amount or entity is left out the same way.
 *
 * Args:
 *   props (ProgramDetailsProps): The door to the API and the language.
 *
 * Returns:
 *   JSX.Element: For example the IRAP page with its five rules under
 *   "Who can apply".
 */
export default function ProgramDetails({ client, language }: ProgramDetailsProps) {
  const labels = PROGRAM_LABELS[language]
  const search = SEARCH_LABELS[language]
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const [loaded, setLoaded] = useState<Loaded>({ state: 'loading' })
  const [attempt, setAttempt] = useState(0)
  const [filters, setFilters] = useState<SearchFilters>(NO_FILTERS)

  useEffect(() => {
    let current = true
    setLoaded({ state: 'loading' })
    client
      .program(slug, language)
      .then((program) => current && setLoaded({ state: 'found', program }))
      .catch((error: Error) => {
        if (!current) return
        setLoaded({ state: error.message.includes('404') ? 'missing' : 'failed' })
      })
    return () => {
      current = false
    }
  }, [client, slug, language, attempt])

  const directory = localePath(language, '/search')
  const program = loaded.state === 'found' ? loaded.program : null
  const colours = program ? LEVEL_COLOURS[program.provider_level] : undefined

  return (
    <main style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '32px 24px 64px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <nav aria-label={labels.breadcrumb} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#4A4F5C' }}>
        <Link to={directory} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: '#13233D', fontWeight: 600 }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#13233D" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M19 12H5M11 6l-6 6 6 6" />
          </svg>
          {labels.directory}
        </Link>
        {program && (
          <>
            <span>/</span>
            <span style={{ color: '#13233D', fontWeight: 500 }}>{program.title}</span>
          </>
        )}
      </nav>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '24px' }}>
        <aside style={{ flex: '0 0 280px', width: '280px', maxWidth: '100%', boxSizing: 'border-box', border: '1px solid #E4E4DF', borderRadius: '12px', background: '#ffffff', overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #ECECE8', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#13233D' }}>{labels.keepSearching}</span>
              <span style={{ fontSize: '12px', color: '#4A4F5C' }}>{labels.adjustFilters}</span>
            </div>
          </div>
          <FilterGroups filters={filters} labels={search} onChange={setFilters} />
          <div style={{ padding: '14px 16px', background: '#F8F8F6' }}>
            <button type="button" onClick={() => navigate(`${directory}?${writeFilters(filters).toString()}`)} style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'center', height: '38px', border: 0, borderRadius: '8px', background: '#13233D', fontSize: '13px', fontWeight: 600, color: '#ffffff', cursor: 'pointer' }}>
              {labels.viewResults}
            </button>
          </div>
        </aside>

        <section style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {loaded.state !== 'found' && (
            <div role={loaded.state === 'loading' ? 'status' : 'alert'} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', padding: '14px 16px', border: '1px solid #E4E4DF', borderRadius: '10px', background: '#F1F1EE', fontSize: '13px', color: '#1F2633' }}>
              <span style={{ flex: '1 1 auto' }}>
                {loaded.state === 'loading' ? labels.loading : loaded.state === 'missing' ? labels.notFound : labels.unreachable}
              </span>
              {loaded.state === 'failed' && (
                <button type="button" onClick={() => setAttempt(attempt + 1)} style={{ height: '36px', padding: '0 14px', borderRadius: '10px', border: '1px solid #D3D3CD', background: '#ffffff', fontSize: '13px', fontWeight: 600, color: '#13233D', cursor: 'pointer' }}>
                  {labels.tryAgain}
                </button>
              )}
            </div>
          )}

          {program && (
            <>
              <div style={{ border: '1px solid #E4E4DF', borderRadius: '14px', background: '#ffffff', padding: '28px', display: 'flex', flexDirection: 'column', gap: '22px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '18px' }}>
                  <span style={{ width: '52px', height: '52px', borderRadius: '14px', background: '#F7EBD8', display: 'flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                    <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#9C5B12" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2.2h12.4a1.5 1.5 0 0 0 1.3-2.2L14 9V3" />
                    </svg>
                  </span>
                  <div style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {colours && (
                        <span style={{ padding: '3px 9px', borderRadius: '6px', background: colours.bg, color: colours.fg, fontSize: '11px', fontWeight: 600 }}>
                          {search.providerLevel[program.provider_level as keyof typeof search.providerLevel]}
                        </span>
                      )}
                      <span style={{ padding: '3px 9px', border: '1px solid #E4E4DF', borderRadius: '6px', background: '#F8F8F6', color: '#33384A', fontSize: '11px', fontWeight: 500 }}>
                        {search.supportTypes[program.support_type]}
                      </span>
                      {program.status !== 'active' && (
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '3px 9px', border: '1px dashed #C9BFAE', borderRadius: '6px', background: '#F8F8F6', color: '#4A4F5C', fontSize: '11px', fontWeight: 600 }}>
                          {search.notReviewed}
                        </span>
                      )}
                    </div>
                    <h1 style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, fontSize: '44px', lineHeight: 1.2, fontWeight: 400, letterSpacing: '-0.015em', color: '#13233D' }}>{program.title}</h1>
                    <span style={{ fontSize: '14px', color: '#4A4F5C' }}>{program.provider}</span>
                  </div>
                </div>

                {program.official_url !== null && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
                    <a href={program.official_url} target="_blank" rel="noopener" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: '42px', padding: '0 18px', borderRadius: '10px', background: '#13233D', fontSize: '14px', fontWeight: 700, color: '#F8F8F6', marginLeft: 'auto' }}>
                      {labels.apply}
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#F8F8F6" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M7 17L17 7M8 7h9v9" />
                      </svg>
                    </a>
                    <span style={{ flex: '1 1 100%', fontSize: '12px', lineHeight: 1.5, color: '#4A4F5C', textAlign: 'right' }}>{labels.applyNote}</span>
                  </div>
                )}

                <div style={{ borderTop: '1px solid #ECECE8', paddingTop: '22px', display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
                  {program.max_amount_cad !== null && (
                    <ProgramFact label={labels.maximumAmount} value={search.upTo(program.max_amount_cad)} />
                  )}
                  <ProgramFact label={labels.typeOfSupport} value={search.supportTypes[program.support_type]} />
                  {colours && (
                    <ProgramFact label={labels.offeredBy} value={search.providerLevel[program.provider_level as keyof typeof search.providerLevel]} />
                  )}
                </div>
              </div>

              <div style={{ border: '1px solid #E4E4DF', borderRadius: '14px', background: '#ffffff', padding: '28px', display: 'flex', flexDirection: 'column', gap: '28px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#13233D' }}>{labels.aboutTheProgram}</h2>
                  <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.7, color: '#3D4352' }}>{program.description}</p>
                </div>
                {program.criteria.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 700, color: '#13233D' }}>{labels.whoCanApply}</h2>
                    {program.criteria.map((rule) => (
                      <p key={rule.position} style={{ margin: 0, fontSize: '14px', lineHeight: 1.7, color: '#3D4352' }}>{rule.explanation}</p>
                    ))}
                  </div>
                )}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 16px', border: '1px solid #E4E4DF', borderRadius: '10px', background: '#F1F1EE' }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#13233D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '1px' }}>
                    <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8v.01" />
                  </svg>
                  <span style={{ fontSize: '13px', lineHeight: 1.6, color: '#1F2633' }}>{labels.reference}</span>
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </main>
  )
}
