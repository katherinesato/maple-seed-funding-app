import type { ProgramMatch } from '../api/ProgramMatch.ts'
import type { Language } from '../Language.ts'

/** The three groups of results. */
type Level = ProgramMatch['level']

/** The kinds of entity that have a coloured tag; unknown ones have none. */
type KnownProviderLevel = Exclude<ProgramMatch['provider_level'], 'unknown'>

/**
 * The words of the Find My Support page, in English and French, copied from
 * the prototype (Diagnostico.dc.html and Diagnostico.fr.dc.html). The
 * questions themselves come from GET /questions.
 *
 * Attributes:
 *   photo: The description of the welcome photo, for screen readers.
 *   tag: The small tag above the title.
 *   title: The title of the welcome card.
 *   intro: The paragraph under the title.
 *   promises: The three lines with a tick.
 *   start: The button that opens question 1.
 *   browse: The link to the Search page.
 *   whyWeAsk: The bold start of the "why we ask" note.
 *   back: The button that goes back.
 *   next: The button that goes to the next question.
 *   seeResults: The button under the last question.
 *   sessionNote: The line under the question card.
 *   resultsTitle: The title of the results.
 *   resultsIntro: The line under it.
 *   yourAnswers: The title of the answer chips.
 *   edit: The word on each chip.
 *   emptyGroup: The text of an empty group.
 *   beforeYouApply: The title of the checklist.
 *   checklistIntro: The line under it.
 *   checklist: The five things to prepare.
 *   startOver: The button that forgets the answers and goes back to the welcome card.
 *   disclaimer: The note at the end of the results.
 *   showWhy: Opens the "not a match" group.
 *   hide: Closes it again.
 *   officialSite: The link to the official page.
 *   questionOf: The counter above a question, for example "Question 2 of 5".
 *   stillMatch: The pill beside it, for example "6 of 8 programs still match".
 *   groupTitle: The title of each group, before the count.
 *   groupDescription: The line under each title.
 *   badge: The word on each card.
 *   providerLevel: The coloured tag of each kind of entity.
 *   loading: While the questions arrive.
 *   checking: While the API checks the rules.
 *   unreachable: When the API does not answer.
 *   tryAgain: The button that asks again.
 */
export type FindMySupportLabels = {
  photo: string
  tag: string
  title: string
  intro: string
  promises: string[]
  start: string
  browse: string
  whyWeAsk: string
  back: string
  next: string
  seeResults: string
  sessionNote: string
  resultsTitle: string
  resultsIntro: string
  yourAnswers: string
  edit: string
  emptyGroup: string
  beforeYouApply: string
  checklistIntro: string
  checklist: string[]
  startOver: string
  disclaimer: string
  showWhy: string
  hide: string
  officialSite: string
  questionOf: (n: number, total: number) => string
  stillMatch: (n: number, total: number) => string
  groupTitle: Record<Level, string>
  groupDescription: Record<Level, string>
  badge: Record<Level, string>
  providerLevel: Record<KnownProviderLevel, string>
  loading: string
  checking: string
  unreachable: string
  tryAgain: string
}

export const FIND_MY_SUPPORT_LABELS: Record<Language, FindMySupportLabels> = {
  en: {
    photo: "A business owner checking options on a laptop",
    tag: "Find My Support",
    title: "Find the support that fits your business",
    intro: "Answer five short questions. We show programs that match their published criteria, explain why, and give you a checklist of what to prepare.",
    promises: ["About 2 minutes, no account needed", "Change any answer at any time", "You choose what is saved"],
    start: "Start",
    browse: "Prefer to browse? Search by filters",
    whyWeAsk: "Why we ask.",
    back: "Back",
    next: "Next",
    seeResults: "See my results",
    sessionNote: "Your answers stay in this session unless you save them to an account.",
    resultsTitle: "Your results",
    resultsIntro: "Based on the published criteria of example programs. Always confirm details on each program's official website.",
    yourAnswers: "YOUR ANSWERS",
    edit: "Edit",
    emptyGroup: "This group is empty for now.",
    beforeYouApply: "Before you apply",
    checklistIntro: "A general checklist that helps with most programs. Tick what you already have.",
    checklist: ["Your business number (BN) and a CRA business account", "Incorporation documents, if your business is incorporated", "Your last two years of financial statements", "A one-page description of your project and budget", "The deadline and application steps on each program's official site"],
    startOver: "Start over",
    disclaimer: "This prototype uses example programs and simplified rules. Please confirm criteria, amounts and deadlines on each program's official website.",
    showWhy: "Show why",
    hide: "Hide",
    officialSite: "Official site",
    questionOf: (n, total) => `Question ${n} of ${total}`,
    stillMatch: (n, total) => `${n} of ${total} programs still match`,
    groupTitle: {"match": "Matches the published criteria", "maybe": "Possible, needs confirming", "not_a_match": "Probably not a match"},
    groupDescription: {"match": "Every criterion we checked fits your answers.", "maybe": "Something is unclear or only partly related. Check it before applying.", "not_a_match": "One or more criteria differ from your profile."},
    badge: {"match": "Matches criteria", "maybe": "To confirm", "not_a_match": "Probably not a match"},
    providerLevel: {"federal": "Federal government", "provincial": "Provincial government", "territorial": "Territorial government", "municipal": "Municipal government", "non_profit": "Non-profit", "private": "Private sector"},
    loading: "Loading the questions…",
    checking: "Checking the rules…",
    unreachable: "We could not reach the service. Please try again.",
    tryAgain: "Try again",
  },
  fr: {
    photo: "Une propriétaire d’entreprise qui consulte ses options sur un portable",
    tag: "Trouver mon aide",
    title: "Trouvez l'aide qui convient à votre entreprise",
    intro: "Répondez à cinq courtes questions. Nous affichons les programmes dont les critères publiés correspondent, nous expliquons pourquoi et nous vous remettons une liste de ce qu'il faut préparer.",
    promises: ["Environ 2 minutes, sans compte", "Modifiez n'importe quelle réponse en tout temps", "Vous choisissez ce qui est enregistré"],
    start: "Commencer",
    browse: "Vous préférez explorer? Recherche par filtres",
    whyWeAsk: "Pourquoi nous demandons.",
    back: "Retour",
    next: "Suivant",
    seeResults: "Voir mes résultats",
    sessionNote: "Vos réponses restent dans cette session tant que vous ne les enregistrez pas dans un compte.",
    resultsTitle: "Vos résultats",
    resultsIntro: "Selon les critères publiés de programmes d'exemple. Vérifiez toujours les détails sur le site officiel de chaque programme.",
    yourAnswers: "VOS RÉPONSES",
    edit: "Modifier",
    emptyGroup: "Ce groupe est vide pour le moment.",
    beforeYouApply: "Avant de présenter une demande",
    checklistIntro: "Une liste générale utile pour la plupart des programmes. Cochez ce que vous avez déjà.",
    checklist: ["Votre numéro d'entreprise (NE) et un compte d'entreprise à l'ARC", "Les documents de constitution, si votre entreprise est constituée en société", "Vos états financiers des deux dernières années", "Une description d'une page de votre projet et de son budget", "La date limite et les étapes de demande sur le site officiel de chaque programme"],
    startOver: "Recommencer",
    disclaimer: "Ce prototype utilise des programmes d'exemple et des règles simplifiées. Veuillez vérifier les critères, les montants et les dates limites sur le site officiel de chaque programme.",
    showWhy: "Voir pourquoi",
    hide: "Masquer",
    officialSite: "Site officiel",
    questionOf: (n, total) => `Question ${n} sur ${total}`,
    stillMatch: (n, total) => `${n} programmes sur ${total} correspondent encore`,
    groupTitle: {"match": "Correspond aux critères publiés", "maybe": "Possible, à confirmer", "not_a_match": "Probablement pas compatible"},
    groupDescription: {"match": "Tous les critères vérifiés correspondent à vos réponses.", "maybe": "Un élément est incertain ou seulement en partie lié. Vérifiez-le avant de présenter une demande.", "not_a_match": "Un ou plusieurs critères diffèrent de votre profil."},
    badge: {"match": "Correspond aux critères", "maybe": "À confirmer", "not_a_match": "Probablement pas compatible"},
    providerLevel: {"federal": "Gouvernement fédéral", "provincial": "Gouvernement provincial", "territorial": "Gouvernement territorial", "municipal": "Administration municipale", "non_profit": "Sans but lucratif", "private": "Secteur privé"},
    loading: "Chargement des questions…",
    checking: "Vérification des règles…",
    unreachable: "Nous n’avons pas pu joindre le service. Veuillez réessayer.",
    tryAgain: "Réessayer",
  },
}
