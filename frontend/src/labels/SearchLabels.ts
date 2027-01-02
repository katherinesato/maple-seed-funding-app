import type { ProviderLevel } from '../api/ProviderLevel.ts'
import type { SupportType } from '../api/SupportType.ts'
import type { Language } from '../Language.ts'

/** The kinds of entity that have a coloured tag; unknown ones have none. */
type KnownProviderLevel = Exclude<ProviderLevel, 'unknown'>

/** The options of the "Offered by" filter that the data can answer. */
export type OfferedBy = 'federal' | 'provincial_or_territorial' | 'non_profit'

/**
 * The words of the Search page and of the filters, in English and French,
 * copied from the prototype (Busca.dc.html and Busca.fr.dc.html). Only the
 * filters the data can answer are here: who offers the support, the type of
 * support and the province or territory.
 *
 * Attributes:
 *   title (string): The title of the page.
 *   intro (string): The line under it.
 *   refine (string): The title of the filter panel.
 *   clearFilters (string): The link that unticks everything.
 *   reviewedOnly (string): The switch for reviewed programs.
 *   reviewedNote (string): The line under the switch.
 *   searchPlaceholder (string): The grey text in the search box.
 *   searchLabel (string): The name of the search box for screen readers.
 *   showing ((shown, total) => string): The count above the cards.
 *   notReviewed (string): The tag of programs whose rules were not checked.
 *   viewDetails (string): The link to the program page.
 *   showMore (string): The button that loads the next programs.
 *   loading (string): While the programs arrive.
 *   unreachable (string): When the API does not answer.
 *   tryAgain (string): The button that asks again.
 *   noResults (string): When no program passes the filters.
 *   offeredBy (string): The title of the first filter.
 *   offeredByOptions (Record<OfferedBy, string>): Its options.
 *   typeOfSupport (string): The title of the second filter.
 *   supportTypes (Record<SupportType, string>): The nine kinds of support.
 *   province (string): The title of the third filter.
 *   regions (Record<string, string>): The regions by code, for example CA
 *     for "All of Canada".
 *   national (string): The place shown on a card for all of Canada.
 *   providerLevel (Record<KnownProviderLevel, string>): The coloured tag of
 *     each kind of entity.
 *   upTo ((amount: number) => string): The amount tag, for example
 *     "Up to $1M".
 */
export type SearchLabels = {
  title: string
  intro: string
  refine: string
  clearFilters: string
  reviewedOnly: string
  reviewedNote: string
  searchPlaceholder: string
  searchLabel: string
  showing: (shown: number, total: number) => string
  notReviewed: string
  viewDetails: string
  showMore: string
  loading: string
  unreachable: string
  tryAgain: string
  noResults: string
  offeredBy: string
  offeredByOptions: Record<OfferedBy, string>
  typeOfSupport: string
  supportTypes: Record<SupportType, string>
  province: string
  regions: Record<string, string>
  national: string
  providerLevel: Record<KnownProviderLevel, string>
  upTo: (amount: number) => string
}

/**
 * Write an amount as the prototype does: $50K and $1M in English, 50 k$ and
 * 1 M$ in French.
 *
 * Args:
 *   amount (number): Whole Canadian dollars, for example 1000000.
 *   language (Language): The language of the page.
 *
 * Returns:
 *   string: For example "$1M", "$2.5M", "$50K" or "1 M$".
 */
function short(amount: number, language: Language): string {
  const millions = amount >= 1_000_000
  const value = millions ? amount / 1_000_000 : amount / 1_000
  const number = Number.isInteger(value) ? String(value) : value.toFixed(1)
  if (language === 'fr') return `${number.replace('.', ',')} ${millions ? 'M' : 'k'}$`
  return `$${number}${millions ? 'M' : 'K'}`
}

export const SEARCH_LABELS: Record<Language, SearchLabels> = {
  en: {
    title: "Program Directory",
    intro: "Explore grants, loans, tax credits and other support from governments, non-profit organizations and the private sector.",
    refine: "Refine search",
    clearFilters: "Clear filters",
    reviewedOnly: "Show only reviewed programs",
    reviewedNote: "Programs marked “Criteria not yet reviewed” stay in the results of every filter until a curator checks them.",
    searchPlaceholder: "Search programs...",
    searchLabel: "Search programs",
    showing: (shown, total) => `Showing ${shown} of ${total} programs`,
    notReviewed: "Criteria not yet reviewed",
    viewDetails: "View details",
    showMore: "Show more programs",
    loading: "Loading the programs…",
    unreachable: "We could not reach the service. Please try again.",
    tryAgain: "Try again",
    noResults: "No program matches these filters.",
    offeredBy: "Offered by",
    offeredByOptions: {"federal": "Federal government", "provincial_or_territorial": "Provincial or territorial government", "non_profit": "Non-profit organization"},
    typeOfSupport: "Type of support",
    supportTypes: {"grants_and_funding": "Grants and funding", "loans_and_capital": "Loans and capital", "tax_credits": "Tax credits", "wage_subsidies_and_internships": "Wage subsidies and internships", "expert_advice": "Expert advice", "partnerships_and_collaboration": "Partnerships and collaboration", "researchers_and_facilities": "Researchers and facilities", "tariff_related_support": "Tariff-related support", "other_support": "Other support"},
    province: "Province or territory",
    regions: {"CA": "All of Canada", "AB": "Alberta", "BC": "British Columbia", "MB": "Manitoba", "NB": "New Brunswick", "NL": "Newfoundland and Labrador", "NT": "Northwest Territories", "NS": "Nova Scotia", "NU": "Nunavut", "ON-NORTH": "Ontario (Northern)", "ON-SOUTH": "Ontario (Southern and Eastern)", "PE": "Prince Edward Island", "QC": "Quebec", "SK": "Saskatchewan", "YT": "Yukon"},
    national: 'National',
    providerLevel: {"federal": "Federal government", "provincial": "Provincial government", "territorial": "Territorial government", "municipal": "Municipal government", "non_profit": "Non-profit", "private": "Private sector"},
    upTo: (amount) => "Up to " + short(amount, 'en'),
  },
  fr: {
    title: "Répertoire des programmes",
    intro: "Explorez les subventions, les prêts, les crédits d'impôt et les autres aides offerts par les gouvernements, les organismes sans but lucratif et le secteur privé.",
    refine: "Affiner la recherche",
    clearFilters: "Effacer les filtres",
    reviewedOnly: "Afficher seulement les programmes révisés",
    reviewedNote: "Les programmes marqués « Critères non encore révisés » restent dans les résultats de chaque filtre jusqu’à ce qu’un curateur les vérifie.",
    searchPlaceholder: "Rechercher des programmes...",
    searchLabel: "Rechercher des programmes",
    showing: (shown, total) => `${shown} programmes affichés sur ${total}`,
    notReviewed: "Critères non encore révisés",
    viewDetails: "Voir les détails",
    showMore: "Afficher plus de programmes",
    loading: "Chargement des programmes…",
    unreachable: "Nous n’avons pas pu joindre le service. Veuillez réessayer.",
    tryAgain: "Réessayer",
    noResults: "Aucun programme ne correspond à ces filtres.",
    offeredBy: "Offert par",
    offeredByOptions: {"federal": "Gouvernement fédéral", "provincial_or_territorial": "Gouvernement provincial ou territorial", "non_profit": "Organisme sans but lucratif"},
    typeOfSupport: "Type d'aide",
    supportTypes: {"grants_and_funding": "Subventions et financement", "loans_and_capital": "Prêts et capital", "tax_credits": "Crédits d'impôt", "wage_subsidies_and_internships": "Subventions salariales et stages", "expert_advice": "Services-conseils spécialisés", "partnerships_and_collaboration": "Partenariats et collaboration", "researchers_and_facilities": "Chercheurs et installations", "tariff_related_support": "Aide liée aux droits de douane", "other_support": "Autres aides"},
    province: "Province ou territoire",
    regions: {"CA": "Tout le Canada", "AB": "Alberta", "BC": "Colombie-Britannique", "MB": "Manitoba", "NB": "Nouveau-Brunswick", "NL": "Terre-Neuve-et-Labrador", "NT": "Territoires du Nord-Ouest", "NS": "Nouvelle-Écosse", "NU": "Nunavut", "ON-NORTH": "Ontario (Nord)", "ON-SOUTH": "Ontario (Sud et Est)", "PE": "Île-du-Prince-Édouard", "QC": "Québec", "SK": "Saskatchewan", "YT": "Yukon"},
    national: 'National',
    providerLevel: {"federal": "Gouvernement fédéral", "provincial": "Gouvernement provincial", "territorial": "Gouvernement territorial", "municipal": "Administration municipale", "non_profit": "Sans but lucratif", "private": "Secteur privé"},
    upTo: (amount) => "Jusqu'à " + short(amount, 'fr'),
  },
}
