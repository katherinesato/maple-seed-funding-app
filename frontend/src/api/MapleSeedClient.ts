import type { MatchRequest } from './MatchRequest.ts'
import type { MatchResponse } from './MatchResponse.ts'
import type { QuestionnaireResponse } from './QuestionnaireResponse.ts'

/**
 * The screens' door to the API: builds each HTTP request and returns its JSON.
 *
 * The Gateway pattern (Fowler): the components never call fetch themselves,
 * they call this class, so the addresses and the JSON rules live in one place.
 * The fetch function is received in the constructor (dependency injection),
 * the same idea as the in-memory repository of the back end: the tests pass a
 * fake fetch and need no server.
 */
export class MapleSeedClient {
  private readonly fetchFn: typeof fetch
  private readonly baseUrl: string

  /**
   * Keep the fetch function and the start of every address.
   *
   * Args:
   *   fetchFn (typeof fetch): The function that sends the requests; the
   *     browser's fetch when left out.
   *   baseUrl (string): The start of every address; "/api" by default, which
   *     Vite (on the computer) and nginx (on EC2) pass to the API.
   */
  constructor(fetchFn?: typeof fetch, baseUrl = '/api') {
    // fetch must be called as a plain function, not as a method of this
    // object, or the browser refuses it; the arrow function takes care of it.
    this.fetchFn = fetchFn ?? ((input, init) => fetch(input, init))
    this.baseUrl = baseUrl
  }

  /**
   * Ask for the questionnaire, with every text in the language of the page.
   *
   * Args:
   *   language ('en' | 'fr'): The language of the texts.
   *
   * Returns:
   *   Promise<QuestionnaireResponse>: For "fr", five questions with
   *   "Où votre entreprise est-elle établie?" first.
   *
   * Raises:
   *   Error: If the API cannot be reached or answers with an error code.
   */
  async questions(language: 'en' | 'fr'): Promise<QuestionnaireResponse> {
    const response = await this.fetchFn(`${this.baseUrl}/questions?language=${language}`)
    return this.read<QuestionnaireResponse>(response)
  }

  /**
   * Send the answers and receive one result per Active program.
   *
   * Args:
   *   request (MatchRequest): The five answers (null for "I'm not sure") and
   *     the language.
   *
   * Returns:
   *   Promise<MatchResponse>: For example eight results, Match first.
   *
   * Raises:
   *   Error: If the API cannot be reached or answers with an error code, for
   *     example 422 when a field has a name the API does not know.
   */
  async match(request: MatchRequest): Promise<MatchResponse> {
    const response = await this.fetchFn(`${this.baseUrl}/match`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    })
    return this.read<MatchResponse>(response)
  }

  /**
   * Check the status code and turn the body into an object.
   *
   * Args:
   *   response (Response): The answer of the API.
   *
   * Returns:
   *   Promise<T>: The JSON of the body, with the type of the contract.
   *
   * Raises:
   *   Error: If the status is not 2xx, for example "The API answered 422.".
   */
  private async read<T>(response: Response): Promise<T> {
    if (!response.ok) {
      throw new Error(`The API answered ${response.status}.`)
    }
    return (await response.json()) as T
  }
}
