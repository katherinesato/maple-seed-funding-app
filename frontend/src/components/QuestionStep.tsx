import type { Question } from '../api/Question.ts'
import type { ScreenLabels } from '../ScreenLabels.ts'

/** What QuestionStep receives from the page. */
type QuestionStepProps = {
  question: Question
  position: number
  total: number
  answer: string | null | undefined
  notSureLabel: string
  labels: ScreenLabels
  onAnswer: (value: string | null) => void
}

/**
 * One question of Find My Support, with its options and "I'm not sure".
 *
 * A presentational component: it keeps no data and calls no API. It draws
 * the question it receives and tells the page which option was chosen
 * through onAnswer, like a Swing panel that fires an ActionEvent.
 *
 * Args:
 *   question (Question): The question from GET /questions.
 *   position (number): Its place, from 1, for the counter.
 *   total (number): How many questions there are.
 *   answer (string | null | undefined): The answer already chosen; null is
 *     "I'm not sure" and undefined is "not answered yet".
 *   notSureLabel (string): The words of "I'm not sure", from GET /questions.
 *   labels (ScreenLabels): The words of the screen in the page's language.
 *   onAnswer ((value: string | null) => void): Called with the code of the
 *     option, or null for "I'm not sure".
 *
 * Returns:
 *   JSX.Element: For example "Question 3 of 5", "How many employees do you
 *   have?" and five choices, "1 to 9" first and "I'm not sure" last.
 */
export default function QuestionStep({
  question,
  position,
  total,
  answer,
  notSureLabel,
  labels,
  onAnswer,
}: QuestionStepProps) {
  const choices = [
    ...question.options.map((option) => ({ value: option.value as string | null, label: option.label })),
    { value: null, label: notSureLabel },
  ]
  return (
    <fieldset className="question-step">
      {/* The counter sits inside the legend: a browser always draws the
          legend first, so anything placed before it would appear below it. */}
      <legend>
        <span className="question-counter">{labels.questionOf(position, total)}</span>
        <h2>{question.text}</h2>
      </legend>
      <p className="question-help">{question.help}</p>
      <div className="choices">
        {choices.map((choice) => (
          <label key={choice.value ?? 'not-sure'} className="choice">
            <input
              type="radio"
              name={question.key}
              checked={answer !== undefined && answer === choice.value}
              onChange={() => onAnswer(choice.value)}
            />
            {choice.label}
          </label>
        ))}
      </div>
      <details className="why-we-ask">
        <summary>{labels.whyWeAsk}</summary>
        <p>{question.why}</p>
      </details>
    </fieldset>
  )
}
