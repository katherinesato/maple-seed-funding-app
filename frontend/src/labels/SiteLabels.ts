import type { Language } from '../Language.ts'

/**
 * The words of the frame of every page: the notice at the top, the header and
 * the two footers, in English and French. The texts are the prototype's.
 *
 * Attributes:
 *   notice (string): The thin strip above the header.
 *   brandName (string): The full name, read by screen readers on the logo.
 *   brandSub (string): The words after "Maple Seed" in the logo.
 *   mainMenu (string): The name of the main menu for screen readers.
 *   search (string): The menu item of the Search page.
 *   findMySupport (string): The menu item of the Find My Support page.
 *   about (string): The menu item of the About page.
 *   otherLanguage (string): The FR / EN link.
 *   otherLanguageName (string): "Français" or "English", in the home footer.
 *   copyright (string): The first line of the footer of the inner pages.
 *   dataCredit (string): The line about the Business Benefits Finder.
 *   disclaimerTitle (string): The bold start of the disclaimer.
 *   disclaimer (string): The rest of the disclaimer.
 *   homeFooter (string): The paragraph of the home footer.
 *   footerMenu (string): The name of the footer menu for screen readers.
 *   aboutTheProject (string): The footer link to the About page.
 */
export type SiteLabels = {
  notice: string
  brandName: string
  brandSub: string
  mainMenu: string
  search: string
  findMySupport: string
  about: string
  otherLanguage: string
  otherLanguageName: string
  copyright: string
  dataCredit: string
  disclaimerTitle: string
  disclaimer: string
  homeFooter: string
  footerMenu: string
  aboutTheProject: string
}

export const SITE_LABELS: Record<Language, SiteLabels> = {
  en: {
    notice: 'Independent learning project, separate from the Government of Canada.',
    brandName: 'Maple Seed Funding Guide',
    brandSub: 'Funding Guide',
    mainMenu: 'Main',
    search: 'Search',
    findMySupport: 'Find My Support',
    about: 'About',
    otherLanguage: 'FR',
    otherLanguageName: 'Français',
    copyright: '\u00a9 2027 Maple Seed Funding Guide. Independent platform.',
    dataCredit:
      'Program information adapted from the Business Benefits Finder (ISED). Contains information licensed under the Open Government Licence \u2013 Canada.',
    disclaimerTitle: 'Independent, non-commercial learning project.',
    disclaimer:
      "Maple Seed Funding Guide is an independent project, run separately from the Government of Canada and from any government, financial institution or educational institution, none of which endorse or sponsor it. The information here is a general guide to help you get started. For decisions about your business, an accountant or adviser is your best partner, and eligibility and funding are always decided by each program. Each program's official website has the final word on criteria, amounts and deadlines, so we recommend confirming them there before you apply.",
    homeFooter:
      'Maple Seed Funding Guide is an independent, non-commercial learning project. It is run independently of any government or financial institution. Program information adapted from the Business Benefits Finder, under the Open Government Licence \u2013 Canada.',
    footerMenu: 'Footer',
    aboutTheProject: 'About the project',
  },
  fr: {
    notice: 'Projet d\u2019apprentissage ind\u00e9pendant, distinct du gouvernement du Canada.',
    brandName: 'Maple Seed Guide de financement',
    brandSub: 'Guide de financement',
    mainMenu: 'Principal',
    search: 'Recherche',
    findMySupport: 'Trouver mon aide',
    about: '\u00c0 propos',
    otherLanguage: 'EN',
    otherLanguageName: 'English',
    copyright: '\u00a9 2027 Maple Seed \u2013 Guide de financement. Plateforme ind\u00e9pendante.',
    dataCredit:
      "Renseignements sur les programmes adapt\u00e9s de l'outil Business Benefits Finder (ISDE). Contient de l'information vis\u00e9e par la Licence du gouvernement ouvert \u2013 Canada.",
    disclaimerTitle: "Projet d'apprentissage ind\u00e9pendant, sans but lucratif.",
    disclaimer:
      "Maple Seed est un projet ind\u00e9pendant, men\u00e9 s\u00e9par\u00e9ment du gouvernement du Canada et de tout gouvernement, institution financi\u00e8re ou \u00e9tablissement d'enseignement, qui ne l'approuvent ni ne le parrainent. Les renseignements pr\u00e9sent\u00e9s ici sont un guide g\u00e9n\u00e9ral pour vous aider \u00e0 d\u00e9marrer. Pour les d\u00e9cisions concernant votre entreprise, un comptable ou un conseiller reste votre meilleur partenaire, et l'admissibilit\u00e9 comme le financement sont toujours d\u00e9cid\u00e9s par chaque programme. Le site officiel de chaque programme fait foi pour les crit\u00e8res, les montants et les dates limites : nous vous recommandons de les y confirmer avant de pr\u00e9senter une demande.",
    homeFooter:
      'Maple Seed \u2013 Guide de financement est un projet d\u2019apprentissage ind\u00e9pendant et non commercial. Il est men\u00e9 de fa\u00e7on ind\u00e9pendante de tout gouvernement et de toute institution financi\u00e8re. Renseignements sur les programmes adapt\u00e9s de l\u2019outil Business Benefits Finder (ISDE), sous la Licence du gouvernement ouvert \u2013 Canada.',
    footerMenu: 'Pied de page',
    aboutTheProject: '\u00c0 propos du projet',
  },
}
