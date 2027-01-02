import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import type { MapleSeedClient } from '../api/MapleSeedClient.ts'
import type { ProgramMatch } from '../api/ProgramMatch.ts'
import type { Question } from '../api/Question.ts'
import type { QuestionnaireResponse } from '../api/QuestionnaireResponse.ts'
import ApplyChecklist from '../components/ApplyChecklist.tsx'
import QuestionStep from '../components/QuestionStep.tsx'
import ResultGroup from '../components/ResultGroup.tsx'
import { FIND_MY_SUPPORT_LABELS } from '../labels/FindMySupportLabels.ts'
import type { Language } from '../Language.ts'
import { localePath } from '../localePath.ts'

/** The answers given so far: a code, null for "I'm not sure", or nothing yet. */
type Answers = Partial<Record<Question['key'], string | null>>

/** Where the person is: the welcome card, a question, or the results. */
type Phase = 'intro' | 'questions' | 'checking' | 'results' | 'error'

/** What the page keeps in the browser tab, so a reload or FR / EN keeps it. */
type Saved = { phase: Phase; step: number; answers: Answers }

/** What FindMySupport receives from App. */
type FindMySupportProps = {
  client: Pick<MapleSeedClient, 'questions' | 'match'>
  language: Language
}

/** The three groups of results, in the order the page shows them. */
const LEVELS: ProgramMatch['level'][] = ['match', 'maybe', 'not_a_match']

/** The only question whose options end with "I'm not sure" in the prototype. */
const NOT_SURE_QUESTION: Question['key'] = 'structure'

/** The name of the answers in the tab's session storage. */
const STORAGE_KEY = 'maple-seed.find-my-support'

/**
 * Read what the page kept in this browser tab.
 *
 * Returns:
 *   Saved: For example { phase: 'questions', step: 2, answers: { province: 'ON' } },
 *   or the welcome card when nothing was kept or the browser refuses.
 */
function load(): Saved {
  try {
    const text = window.sessionStorage.getItem(STORAGE_KEY)
    if (text) {
      const saved = JSON.parse(text) as Saved
      const phase = saved.phase === 'results' || saved.phase === 'checking' ? 'results' : saved.phase
      return { ...saved, phase: phase === 'error' ? 'questions' : phase }
    }
  } catch {
    // Storage can be off (private windows); the page then starts from zero.
  }
  return { phase: 'intro', step: 0, answers: {} }
}

/**
 * The Find My Support page, as in the prototype (Diagnostico.dc.html): the
 * welcome card, the five questions, then the results with the checklist.
 *
 * The container component of the screen, like the controller of the back
 * end: it is the only one that keeps the answers and talks to the API, and
 * it hands the data down to QuestionStep, ResultGroup and ApplyChecklist as
 * props. The client is received as a prop (dependency injection), so the
 * tests pass a fake one and need no server. After each answer it asks
 * POST /match again, for the "n of t programs still match" pill.
 *
 * Args:
 *   props (FindMySupportProps): The door to the API and the language of
 *     the page.
 *
 * Returns:
 *   JSX.Element: For example "Question 1 of 5" with its options, or the
 *   three groups of results after "See my results".
 */
export default function FindMySupport({ client, language }: FindMySupportProps) {
  const labels = FIND_MY_SUPPORT_LABELS[language]
  const [saved] = useState(load)
  const [questionnaire, setQuestionnaire] = useState<QuestionnaireResponse | null>(null)
  const [questionsFailed, setQuestionsFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [phase, setPhase] = useState<Phase>(saved.phase)
  const [step, setStep] = useState(saved.step)
  const [answers, setAnswers] = useState<Answers>(saved.answers)
  const [results, setResults] = useState<ProgramMatch[]>([])
  const [live, setLive] = useState<{ left: number; total: number } | null>(null)
  const [resultsLanguage, setResultsLanguage] = useState<Language | null>(null)

  useEffect(() => {
    let current = true
    setQuestionsFailed(false)
    client
      .questions(language)
      .then((answer) => current && setQuestionnaire(answer))
      .catch(() => current && setQuestionsFailed(true))
    return () => {
      current = false
    }
  }, [client, language, attempt])

  useEffect(() => {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ phase, step, answers }))
    } catch {
      // Without storage the page still works; it only forgets on reload.
    }
  }, [phase, step, answers])

  // The pill "n of t programs still match": ask again after each answer.
  useEffect(() => {
    let current = true
    client
      .match({ ...answers, language })
      .then((answer) => {
        if (!current) return
        const left = answer.results.filter((r) => r.level !== 'not_a_match').length
        setLive({ left, total: answer.results.length })
      })
      .catch(() => current && setLive(null))
    return () => {
      current = false
    }
  }, [client, answers, language])

  /** Send the answers to POST /match and show the results. */
  async function submit() {
    setPhase('checking')
    try {
      const answer = await client.match({ ...answers, language })
      setResults(answer.results)
      setResultsLanguage(language)
      setPhase('results')
    } catch {
      setPhase('error')
    }
  }

  // Results kept from before a reload or a change of language: ask again.
  useEffect(() => {
    if (saved.phase === 'results') void submit()
    // Only once, when the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  /** Forget every answer and go back to the welcome card, as "Start over" does in the prototype. */
  function startOver() {
    setAnswers({})
    setResults([])
    setStep(0)
    setPhase('intro')
  }

  // FR / EN while the results are open: ask again in the new language.
  useEffect(() => {
    if (phase === 'results' && resultsLanguage !== null && resultsLanguage !== language) void submit()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language])

  const main = (children: React.ReactNode) => (
    <main style={{ maxWidth: '880px', width: '100%', margin: '0 auto', padding: '40px 24px 72px', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {children}
    </main>
  )

  const note = (text: string, role: 'status' | 'alert', retry?: () => void) =>
    main(
      <div role={role} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', padding: '14px 16px', border: '1px solid #E4E4DF', borderRadius: '10px', background: '#F1F1EE', fontSize: '13px', lineHeight: 1.6, color: '#1F2633' }}>
        <span style={{ flex: '1 1 auto' }}>{text}</span>
        {retry && (
          <button type="button" onClick={retry} style={{ height: '36px', padding: '0 14px', borderRadius: '10px', border: '1px solid #D3D3CD', background: '#ffffff', fontSize: '13px', fontWeight: 600, color: '#13233D', cursor: 'pointer' }}>
            {labels.tryAgain}
          </button>
        )}
      </div>,
    )

  if (phase === 'intro') {
    return main(
      <section style={{ border: '1px solid #E4E4DF', borderRadius: '16px', background: '#ffffff', padding: '40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <img src='/photos/find-my-support.jpg' alt={labels.photo} style={{ width: '100%', aspectRatio: '21 / 8', background: '#E7E7E3', borderRadius: '12px', objectFit: 'cover', objectPosition: 'center 20%', display: 'block' }} />
        <span style={{ alignSelf: 'flex-start', padding: '4px 10px', borderRadius: '6px', background: '#F1F1EE', color: '#13233D', fontSize: '12px', fontWeight: 600 }}>{labels.tag}</span>
        <h1 style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, fontSize: '44px', lineHeight: 1.15, fontWeight: 400, letterSpacing: '-0.015em', color: '#13233D' }}>{labels.title}</h1>
        <p style={{ margin: 0, maxWidth: '640px', fontSize: '16px', lineHeight: 1.6, color: '#4A4F5C' }}>{labels.intro}</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {labels.promises.map((promise) => (
            <span key={promise} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: '#33384A' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1E5A3C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5 9-10" />
              </svg>
              {promise}
            </span>
          ))}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '16px' }}>
          <button type="button" onClick={() => { setStep(0); setPhase('questions') }} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: '46px', padding: '0 24px', border: 0, borderRadius: '10px', background: '#13233D', color: '#ffffff', fontSize: '15px', fontWeight: 600, cursor: 'pointer' }}>
            {labels.start}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
          <Link to={localePath(language, '/search')} style={{ fontSize: '14px', fontWeight: 600, color: '#13233D' }}>{labels.browse}</Link>
        </div>
      </section>,
    )
  }

  if (questionsFailed) return note(labels.unreachable, 'alert', () => setAttempt(attempt + 1))
  if (questionnaire === null) return note(labels.loading, 'status')
  if (phase === 'checking') return note(labels.checking, 'status')
  if (phase === 'error') return note(labels.unreachable, 'alert', () => void submit())

  const questions = questionnaire.questions

  if (phase === 'results') {
    const optionLabel = (question: Question) => {
      const value = answers[question.key]
      if (value === null) return questionnaire.not_sure_label
      return question.options.find((o) => o.value === value)?.label ?? ''
    }
    return main(
      <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <h1 style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, fontSize: '44px', fontWeight: 400, letterSpacing: '-0.015em', color: '#13233D', lineHeight: 1.15 }}>{labels.resultsTitle}</h1>
          <p style={{ margin: 0, maxWidth: '680px', fontSize: '14px', lineHeight: 1.6, color: '#4A4F5C' }}>{labels.resultsIntro}</p>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <span style={{ fontSize: '11px', letterSpacing: '0.06em', fontWeight: 600, color: '#4A4F5C' }}>{labels.yourAnswers}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {questions.map((question, index) => (
              <button key={question.key} type="button" onClick={() => { setStep(index); setPhase('questions') }} style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', height: '34px', padding: '0 12px', borderRadius: '999px', border: '1px solid #D3D3CD', background: '#ffffff', fontSize: '13px', color: '#13233D', cursor: 'pointer' }}>
                {optionLabel(question)}
                <span style={{ fontSize: '12px', fontWeight: 600, color: '#13233D' }}>{labels.edit}</span>
              </button>
            ))}
          </div>
        </div>
        {LEVELS.map((level) => (
          <ResultGroup key={level} level={level} programs={results.filter((r) => r.level === level)} labels={labels} />
        ))}
        <ApplyChecklist labels={labels} />
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px' }}>
          <button type="button" onClick={startOver} style={{ height: '42px', padding: '0 16px', borderRadius: '10px', border: '1px solid #D3D3CD', background: '#ffffff', fontSize: '14px', fontWeight: 600, color: '#13233D', cursor: 'pointer' }}>
            {labels.startOver}
          </button>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', padding: '14px 16px', border: '1px solid #E4E4DF', borderRadius: '10px', background: '#F1F1EE' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#13233D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: '0 0 auto', marginTop: '1px' }}>
            <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8v.01" />
          </svg>
          <span style={{ fontSize: '13px', lineHeight: 1.6, color: '#1F2633' }}>{labels.disclaimer}</span>
        </div>
      </div>,
    )
  }

  const index = Math.min(step, questions.length - 1)
  const question = questions[index]
  const isLast = index === questions.length - 1
  return main(
    <QuestionStep
      question={question}
      position={index + 1}
      total={questions.length}
      stillMatch={live === null ? null : labels.stillMatch(live.left, live.total)}
      answer={answers[question.key]}
      notSureLabel={question.key === NOT_SURE_QUESTION ? questionnaire.not_sure_label : null}
      labels={labels}
      onAnswer={(value) => setAnswers({ ...answers, [question.key]: value })}
      onBack={() => (index === 0 ? setPhase('intro') : setStep(index - 1))}
      onNext={() => (isLast ? void submit() : setStep(index + 1))}
      isLast={isLast}
    />,
  )
}
