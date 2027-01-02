/**
 * The words of the screens themselves, in English and French.
 *
 * The questions and their options come from GET /questions, because the back
 * end already knows them. These labels belong only to the interface (group
 * titles, buttons, links), like the captions of the buttons of a Swing
 * window, so they live here. The texts are the ones of the prototype.
 *
 * Attributes:
 *   questionOf ((n: number, total: number) => string): The counter above a
 *     question, for example "Question 2 of 5".
 *   whyWeAsk (string): The title of the "why we ask" note.
 *   back (string): The button that goes to the previous question.
 *   next (string): The button that goes to the next question.
 *   seeResults (string): The button under the last question.
 *   checking (string): The message while the API answers.
 *   unreachable (string): The message when the API does not answer.
 *   changeAnswers (string): The button that goes back to question 1.
 *   groupTitle (Record<level, string>): The title of each group of results.
 *   groupDescription (Record<level, string>): The line under each title.
 *   badge (Record<level, string>): The short word on each card.
 *   verdict (Record<verdict, string>): The words of each verdict, read by
 *     screen readers next to the ✓, ? and ✗ marks.
 *   confirmBeforeApplying (string): The title of the rules to check on the
 *     official page.
 *   source (string): The link to the page a rule comes from.
 *   officialSite (string): The link to the program's official page.
 *   showWhy (string): The button that opens the "Not a match" group.
 *   hide (string): The button that closes it again.
 *   pageTitle (string): The title of the Find My Support page.
 *   brandSub (string): The words after "Maple Seed" in the header.
 *   otherLanguage (string): The link that switches language, for example
 *     "FR" on the English page.
 *   otherLanguageName (string): The full name of that language, read by
 *     screen readers.
 *   loading (string): The message while the questions arrive.
 *   tryAgain (string): The button that asks the API again after an error.
 */
export type ScreenLabels = {
  questionOf: (n: number, total: number) => string
  whyWeAsk: string
  back: string
  next: string
  seeResults: string
  checking: string
  unreachable: string
  changeAnswers: string
  groupTitle: Record<'match' | 'maybe' | 'not_a_match', string>
  groupDescription: Record<'match' | 'maybe' | 'not_a_match', string>
  badge: Record<'match' | 'maybe' | 'not_a_match', string>
  verdict: Record<'fits' | 'to_confirm' | 'does_not_fit' | 'confirm_before_applying', string>
  confirmBeforeApplying: string
  source: string
  officialSite: string
  showWhy: string
  hide: string
  pageTitle: string
  brandSub: string
  otherLanguage: string
  otherLanguageName: string
  loading: string
  tryAgain: string
}

/** The labels of the site in each of its two languages. */
export const SCREEN_LABELS: Record<'en' | 'fr', ScreenLabels> = {
  en: {
    questionOf: (n, total) => `Question ${n} of ${total}`,
    whyWeAsk: 'Why we ask.',
    back: 'Back',
    next: 'Next',
    seeResults: 'See my results',
    checking: 'Checking the rules\u2026',
    unreachable: 'We could not reach the service. Please try again.',
    changeAnswers: 'Change my answers',
    groupTitle: {
      match: 'Matches the published criteria',
      maybe: 'Possible, needs confirming',
      not_a_match: 'Probably not a match',
    },
    groupDescription: {
      match: 'Every criterion we checked fits your answers.',
      maybe: 'Something is unclear or only partly related. Check it before applying.',
      not_a_match: 'One or more criteria differ from your profile.',
    },
    badge: { match: 'Matches criteria', maybe: 'To confirm', not_a_match: 'Not a match' },
    verdict: {
      fits: 'Fits',
      to_confirm: 'To confirm',
      does_not_fit: 'Does not fit',
      confirm_before_applying: 'Confirm before applying',
    },
    confirmBeforeApplying: 'Confirm before applying',
    source: 'Source',
    officialSite: 'Official site',
    showWhy: 'Show why',
    hide: 'Hide',
    pageTitle: 'Find My Support',
    brandSub: 'Funding Guide',
    otherLanguage: 'FR',
    otherLanguageName: 'Fran\u00e7ais',
    loading: 'Loading the questions\u2026',
    tryAgain: 'Try again',
  },
  fr: {
    questionOf: (n, total) => `Question ${n} sur ${total}`,
    whyWeAsk: 'Pourquoi nous demandons.',
    back: 'Retour',
    next: 'Suivant',
    seeResults: 'Voir mes r\u00e9sultats',
    checking: 'V\u00e9rification des r\u00e8gles\u2026',
    unreachable: 'Nous n\u2019avons pas pu joindre le service. Veuillez r\u00e9essayer.',
    changeAnswers: 'Modifier mes r\u00e9ponses',
    groupTitle: {
      match: 'Correspond aux crit\u00e8res publi\u00e9s',
      maybe: 'Possible, \u00e0 confirmer',
      not_a_match: 'Probablement pas compatible',
    },
    groupDescription: {
      match: 'Tous les crit\u00e8res v\u00e9rifi\u00e9s correspondent \u00e0 vos r\u00e9ponses.',
      maybe:
        'Un \u00e9l\u00e9ment est incertain ou seulement en partie li\u00e9. V\u00e9rifiez-le avant de pr\u00e9senter une demande.',
      not_a_match: 'Un ou plusieurs crit\u00e8res diff\u00e8rent de votre profil.',
    },
    badge: {
      match: 'Correspond aux crit\u00e8res',
      maybe: '\u00c0 confirmer',
      not_a_match: 'Pas compatible',
    },
    verdict: {
      fits: 'Correspond',
      to_confirm: '\u00c0 confirmer',
      does_not_fit: 'Ne correspond pas',
      confirm_before_applying: '\u00c0 confirmer avant de pr\u00e9senter une demande',
    },
    confirmBeforeApplying: '\u00c0 confirmer avant de pr\u00e9senter une demande',
    source: 'Source',
    officialSite: 'Site officiel',
    showWhy: 'Voir pourquoi',
    hide: 'Masquer',
    pageTitle: 'Trouver mon aide',
    brandSub: 'Guide de financement',
    otherLanguage: 'EN',
    otherLanguageName: 'English',
    loading: 'Chargement des questions\u2026',
    tryAgain: 'R\u00e9essayer',
  },
}
