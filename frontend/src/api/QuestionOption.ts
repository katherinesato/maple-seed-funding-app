/**
 * One option of a question, as GET /questions sends it.
 *
 * It mirrors the Python DTO api/question_option.py.
 *
 * Attributes:
 *   value (string): The code sent back in POST /match, for example "micro".
 *   label (string): The words on the screen, for example "1 to 9".
 */
export type QuestionOption = {
  value: string
  label: string
}
