import type { Language } from '../Language.ts'

/**
 * The words of the Program details page, in English and French, copied from
 * the prototype (Programa.dc.html and Programa.fr.dc.html). The filter
 * panel reuses the words of SearchLabels.
 *
 * Attributes:
 *   breadcrumb (string): The name of the breadcrumb for screen readers.
 *   directory (string): The link back to the Search page.
 *   keepSearching (string): The title of the filter panel.
 *   adjustFilters (string): The line under it.
 *   viewResults (string): The button that opens Search with the ticked filters.
 *   apply (string): The button to the official website.
 *   applyNote (string): The line under it.
 *   maximumAmount (string): The label of the amount.
 *   typeOfSupport (string): The label of the type.
 *   offeredBy (string): The label of the entity.
 *   aboutTheProgram (string): The title of the description.
 *   whoCanApply (string): The title of the rules.
 *   reference (string): The note at the end.
 *   notFound (string): When the address names no program.
 *   loading (string): While the program arrives.
 *   unreachable (string): When the API does not answer.
 *   tryAgain (string): The button that asks again.
 */
export type ProgramLabels = {
  breadcrumb: string
  directory: string
  keepSearching: string
  adjustFilters: string
  viewResults: string
  apply: string
  applyNote: string
  maximumAmount: string
  typeOfSupport: string
  offeredBy: string
  aboutTheProgram: string
  whoCanApply: string
  reference: string
  notFound: string
  loading: string
  unreachable: string
  tryAgain: string
}

export const PROGRAM_LABELS: Record<Language, ProgramLabels> = {
  en: {
    breadcrumb: "Breadcrumb",
    directory: "Program Directory",
    keepSearching: "Keep searching",
    adjustFilters: "Adjust the filters to see other programs.",
    viewResults: "View results",
    apply: "Apply on the official website",
    applyNote: "You apply on the program's official website. You will leave Maple Seed Funding Guide.",
    maximumAmount: "Maximum amount",
    typeOfSupport: "Type of support",
    offeredBy: "Offered by",
    aboutTheProgram: "About the program",
    whoCanApply: "Who can apply",
    reference: "This is a reference summary. Confirm criteria, amounts, deadlines and application status on the program's official website before applying.",
    notFound: "We could not find this program.",
    loading: "Loading the program…",
    unreachable: "We could not reach the service. Please try again.",
    tryAgain: "Try again",
  },
  fr: {
    breadcrumb: "Fil d'Ariane",
    directory: "Répertoire des programmes",
    keepSearching: "Poursuivre la recherche",
    adjustFilters: "Ajustez les filtres pour voir d'autres programmes.",
    viewResults: "Voir les résultats",
    apply: "Présenter une demande sur le site officiel",
    applyNote: "La demande se fait sur le site officiel du programme. Vous quittez Maple Seed.",
    maximumAmount: "Montant maximal",
    typeOfSupport: "Type d'aide",
    offeredBy: "Offert par",
    aboutTheProgram: "À propos du programme",
    whoCanApply: "Qui peut participer",
    reference: "Ceci est un résumé à titre de référence. Vérifiez les critères, les montants, les dates limites et l'état des demandes sur le site officiel du programme avant de présenter une demande.",
    notFound: "Nous n’avons pas trouvé ce programme.",
    loading: "Chargement du programme…",
    unreachable: "Nous n’avons pas pu joindre le service. Veuillez réessayer.",
    tryAgain: "Réessayer",
  },
}
