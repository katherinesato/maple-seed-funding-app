import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router'
import type { MapleSeedClient } from '../api/MapleSeedClient.ts'
import type { ProgramSummary } from '../api/ProgramSummary.ts'
import FilterGroups from '../components/FilterGroups.tsx'
import ProgramCard from '../components/ProgramCard.tsx'
import { SEARCH_LABELS } from '../labels/SearchLabels.ts'
import type { Language } from '../Language.ts'
import { NO_FILTERS, readFilters, toQuery, writeFilters, type SearchFilters } from '../SearchFilters.ts'

/** What Search receives from App. */
type SearchProps = {
  client: Pick<MapleSeedClient, 'programs'>
  language: Language
}

/** How many programs each page of results asks for. */
export const PAGE_SIZE = 24

/**
 * The Search page (program directory), as in the prototype (Busca.dc.html):
 * the filter panel on the left and the program cards on the right.
 *
 * A container component: it reads the filters from the address, asks
 * GET /programs through the client and hands the programs to ProgramCard.
 * The filters live in the address, so a search can be shared as a link.
 * "Show more programs" asks for the next page, because the catalogue has
 * more than 1,600 programs.
 *
 * Args:
 *   props (SearchProps): The door to the API and the language.
 *
 * Returns:
 *   JSX.Element: For example "Showing 24 of 1615 programs" and 24 cards.
 */
export default function Search({ client, language }: SearchProps) {
  const labels = SEARCH_LABELS[language]
  const [params, setParams] = useSearchParams()
  const filters = readFilters(params)
  const key = writeFilters(filters).toString()
  const [text, setText] = useState(filters.text)
  const [programs, setPrograms] = useState<ProgramSummary[]>([])
  const [total, setTotal] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  /**
   * Put new filters in the address; the page then asks the API again.
   *
   * Args:
   *   next (SearchFilters): The filters after a tick or a word.
   */
  function change(next: SearchFilters) {
    setParams(writeFilters(next), { replace: true })
  }

  // Wait until the person stops typing for a moment before searching.
  useEffect(() => {
    if (text === filters.text) return
    const timer = window.setTimeout(() => change({ ...filters, text }), 300)
    return () => window.clearTimeout(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])

  useEffect(() => {
    let current = true
    setFailed(false)
    setTotal(null)
    client
      .programs(toQuery(filters, language, 0, PAGE_SIZE))
      .then((answer) => {
        if (!current) return
        setPrograms(answer.results)
        setTotal(answer.total)
      })
      .catch(() => current && setFailed(true))
    return () => {
      current = false
    }
    // The key holds every filter, so a new tick asks again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [client, key, language, attempt])

  /** Ask for the next page and add it under the cards already shown. */
  async function showMore() {
    try {
      const answer = await client.programs(toQuery(filters, language, programs.length, PAGE_SIZE))
      setPrograms([...programs, ...answer.results])
      setTotal(answer.total)
    } catch {
      setFailed(true)
    }
  }

  const reviewed = filters.reviewedOnly
  return (
    <main style={{ maxWidth: '1200px', width: '100%', margin: '0 auto', padding: '40px 24px 64px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h1 style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, fontSize: '44px', fontWeight: 400, letterSpacing: '-0.015em', color: '#13233D', lineHeight: 1.15 }}>{labels.title}</h1>
          <p style={{ margin: 0, fontSize: '14px', color: '#4A4F5C' }}>{labels.intro}</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: '24px' }}>
        <aside style={{ flex: '0 0 280px', width: '280px', maxWidth: '100%', boxSizing: 'border-box', border: '1px solid #E4E4DF', borderRadius: '12px', background: '#ffffff', overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px', borderBottom: '1px solid #ECECE8', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '14px', fontWeight: 600, color: '#13233D' }}>{labels.refine}</span>
            <button type="button" onClick={() => { setText(''); change(NO_FILTERS) }} style={{ padding: 0, border: 0, background: 'transparent', cursor: 'pointer', fontSize: '12px', fontWeight: 600, color: '#13233D' }}>
              {labels.clearFilters}
            </button>
          </div>
          <div style={{ padding: '12px 16px', borderBottom: '1px solid #ECECE8', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <button type="button" role="switch" aria-checked={reviewed} onClick={() => change({ ...filters, reviewedOnly: !reviewed })} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', width: '100%', padding: 0, border: 0, background: 'transparent', cursor: 'pointer', fontFamily: 'inherit', fontSize: '13px', fontWeight: 600, color: '#13233D', textAlign: 'left' }}>
              {labels.reviewedOnly}
              <span style={{ flex: '0 0 auto', width: '34px', height: '20px', borderRadius: '10px', background: reviewed ? '#13233D' : '#D3D3CD', position: 'relative', display: 'inline-block' }}>
                <span style={{ position: 'absolute', top: '2px', left: reviewed ? '16px' : '2px', width: '16px', height: '16px', borderRadius: '50%', background: '#ffffff', boxShadow: '0 1px 2px rgba(15,31,61,0.25)' }} />
              </span>
            </button>
            <span style={{ fontSize: '12px', lineHeight: 1.5, color: '#4A4F5C' }}>{labels.reviewedNote}</span>
          </div>
          <FilterGroups filters={filters} labels={labels} onChange={change} />
        </aside>

        <section style={{ flex: '1 1 560px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '0 16px', height: '44px', border: '1px solid #D3D3CD', borderRadius: '12px', background: '#ffffff' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A8A84" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4" />
            </svg>
            <input type="text" value={text} onChange={(event) => setText(event.target.value)} placeholder={labels.searchPlaceholder} aria-label={labels.searchLabel} style={{ flex: 1, border: 0, outline: 0, background: 'transparent', fontFamily: 'inherit', fontSize: '14px', color: '#13233D' }} />
          </label>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px' }}>
            <span role="status" style={{ fontSize: '13px', color: '#4A4F5C' }}>
              {failed ? labels.unreachable : total === null ? labels.loading : labels.showing(programs.length, total)}
            </span>
            {failed && (
              <button type="button" onClick={() => setAttempt(attempt + 1)} style={{ height: '34px', padding: '0 14px', borderRadius: '10px', border: '1px solid #D3D3CD', background: '#ffffff', fontSize: '13px', fontWeight: 600, color: '#13233D', cursor: 'pointer' }}>
                {labels.tryAgain}
              </button>
            )}
          </div>
          {total === 0 && <span style={{ fontSize: '13px', color: '#4A4F5C' }}>{labels.noResults}</span>}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '16px' }}>
            {programs.map((program) => (
              <ProgramCard key={program.slug} program={program} language={language} labels={labels} />
            ))}
          </div>
          {total !== null && programs.length < total && (
            <button type="button" onClick={() => void showMore()} style={{ alignSelf: 'center', height: '42px', padding: '0 20px', borderRadius: '10px', border: '1px solid #D3D3CD', background: '#ffffff', fontSize: '14px', fontWeight: 600, color: '#13233D', cursor: 'pointer' }}>
              {labels.showMore}
            </button>
          )}
        </section>
      </div>
    </main>
  )
}
