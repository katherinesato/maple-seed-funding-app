import { useEffect, useState } from 'react'
import type { MapleSeedClient } from '../api/MapleSeedClient.ts'
import type { MatchRequest } from '../api/MatchRequest.ts'
import type { ProgramMatch } from '../api/ProgramMatch.ts'
import type { Question } from '../api/Question.ts'
import type { QuestionnaireResponse } from '../api/QuestionnaireResponse.ts'
import QuestionStep from '../components/QuestionStep.tsx'
import ResultGroup from '../components/ResultGroup.tsx'
import type { ScreenLabels } from '../ScreenLabels.ts'

/** The answers given so far: a code, null for "I'm not sure", or nothing yet. */
type Answers = Partial<Record<Question['key'], string | null>>

/** Where the person is in the page. */
type Phase = 'questions' | 'checking' | 'results' | 'error'

/** What FindMySupport receives from App. */
type FindMySupportProps = {
  client: Pick<MapleSeedClient, 'questions' | 'match'>
  language: 'en' | 'fr'
  labels: ScreenLabels
}

/** The three groups of results, in the order the page shows them. */
const LEVELS: ProgramMatch['level'][] = ['match', 'maybe', 'not_a_match']

/**
 * The Find My Support page: the five questions, then the results.
 *
 * The container component of the screen, like the controller of the back
 * end: it is the only one that keeps the answers and talks to the API, and
 * it hands the data down to QuestionStep and ResultGroup as props. The
 * client is received as a prop (dependency injection), so the tests pass a
 * fake one and need no server.
 *
 * Args:
 *   client (Pick<MapleSeedClient, 'questions' | 'match'>): The door to the API.
 *   language ('en' | 'fr'): The language chosen in the header.
 *   labels (ScreenLabels): The words of the screen in that language.
 *
 * Returns:
 *   JSX.Element: For example "Question 1 of 5" with its options, or the
 *   three groups of results after "See my results".
 */
export default function FindMySupport({ client, language, labels }: FindMySupportProps) {
  const [questionnaire, setQuestionnaire] = useState<QuestionnaireResponse | null>(null)
  const [questionsFailed, setQuestionsFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [phase, setPhase] = useState<Phase>('questions')
  const [results, setResults] = useState<ProgramMatch[]>([])
  const [resultsLanguage, setResultsLanguage] = useState(language)

  // Ask for the questions when the page opens, when the language changes and
  // when the person clicks "Try again". The flag ignores a late answer that
  // arrives after the language has changed again.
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

  /**
   * Send the answers to POST /match and show the results.
   *
   * Args:
   *   inLanguage ('en' | 'fr'): The language the results must come in.
   */
  async function submit(inLanguage: 'en' | 'fr') {
    setPhase('checking')
    const request: MatchRequest = { ...answers, language: inLanguage }
    try {
      const answer = await client.match(request)
      setResults(answer.results)
      setResultsLanguage(inLanguage)
      setPhase('results')
    } catch {
      setPhase('error')
    }
  }

  // The results already on the screen follow the language of the header.
  useEffect(() => {
    if (phase === 'results' && resultsLanguage !== language) {
      void submit(language)
    }
    // submit is left out of the list on purpose: it is recreated on every
    // render, and only a change of language should send the answers again.
  }, [language, phase, resultsLanguage])

  if (questionsFailed) {
    return (
      <section className="find-my-support">
        <h1>{labels.pageTitle}</h1>
        <p role="alert">{labels.unreachable}</p>
        <button type="button" className="button" onClick={() => setAttempt(attempt + 1)}>
          {labels.tryAgain}
        </button>
      </section>
    )
  }

  if (questionnaire === null) {
    return (
      <section className="find-my-support">
        <h1>{labels.pageTitle}</h1>
        <p role="status">{labels.loading}</p>
      </section>
    )
  }

  const questions = questionnaire.questions
  const question = questions[step]
  const answered = answers[question.key] !== undefined
  const last = step === questions.length - 1

  if (phase === 'checking') {
    return (
      <section className="find-my-support">
        <h1>{labels.pageTitle}</h1>
        <p role="status">{labels.checking}</p>
      </section>
    )
  }

  if (phase === 'results') {
    return (
      <section className="find-my-support">
        <h1>{labels.pageTitle}</h1>
        {LEVELS.map((level) => (
          <ResultGroup
            key={level}
            level={level}
            programs={results.filter((result) => result.level === level)}
            labels={labels}
          />
        ))}
        <button
          type="button"
          className="button"
          onClick={() => {
            setStep(0)
            setPhase('questions')
          }}
        >
          {labels.changeAnswers}
        </button>
      </section>
    )
  }

  return (
    <section className="find-my-support">
      <h1>{labels.pageTitle}</h1>
      <QuestionStep
        question={question}
        position={step + 1}
        total={questions.length}
        answer={answers[question.key]}
        notSureLabel={questionnaire.not_sure_label}
        labels={labels}
        onAnswer={(value) => setAnswers({ ...answers, [question.key]: value })}
      />
      {phase === 'error' && <p role="alert">{labels.unreachable}</p>}
      <div className="step-buttons">
        <button type="button" className="button" disabled={step === 0} onClick={() => setStep(step - 1)}>
          {labels.back}
        </button>
        {last ? (
          <button type="button" className="button primary" disabled={!answered} onClick={() => void submit(language)}>
            {labels.seeResults}
          </button>
        ) : (
          <button type="button" className="button primary" disabled={!answered} onClick={() => setStep(step + 1)}>
            {labels.next}
          </button>
        )}
      </div>
    </section>
  )
}
