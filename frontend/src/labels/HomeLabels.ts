import type { Language } from '../Language.ts'

/**
 * The words of the Home page, in English and French, copied from the
 * prototype (Main.dc.html and Main.fr.dc.html).
 *
 * Every attribute is a string named after the first words of its English
 * text, for example findTheSupportYour for the title.
 */
export type HomeLabels = {
  forCanadianSmallAnd: string
  findTheSupportYour: string
  grantsLoansAndTax: string
  findMySupport: string
  browseAllPrograms: string
  about2MinutesNo: string
  photoASmallBusiness: string
  yourResults: string
  illustrativeExample: string
  manufacturingOntario1049: string
  industrialResearchAssistanceProgram: string
  match: string
  nationalResearchCouncilCanada: string
  provinceFitsSizeFits: string
  srEdTaxIncentive: string
  maybe: string
  canadaRevenueAgencyTax: string
  toConfirmYourBusiness: string
  canexportSmes: string
  notAMatch: string
  globalAffairsCanadaGrant: string
  doesNotFitThis: string
  madeForTheBusinesses: string
  forSmallAndMedium: string
  photoElectricianOrCarpenter: string
  hiringAndTraining: string
  wageSubsidiesAndTraining: string
  photoBakeryCafOr: string
  newEquipmentGoingDigital: string
  loansAndGrantsFor: string
  photoSmallFactoryOr: string
  savingEnergyInnovating: string
  fundingForEnergyEfficiency: string
  onePlaceToFind: string
  step1: string
  find: string
  searchOneDirectoryOf: string
  step2: string
  understand: string
  seeEachProgramAs: string
  step3: string
  prepare: string
  saveTheProgramsThat: string
  photoWideViewOf: string
  clearInformationBetterDecisions: string
  weWalkYouThrough: string
  clearPublishedRules: string
  resultsFollowEachProgram: string
  alwaysExplained: string
  everyResultExplainsWhat: string
  privateByDesign: string
  yourInformationIsSaved: string
  englishAndFrench: string
  bothLanguagesFromThe: string
  seeWhichProgramsFit: string
  fiveQuestionsAboutTwo: string
}

export const HOME_LABELS: Record<Language, HomeLabels> = {
  en: {
    forCanadianSmallAnd: "For Canadian small and medium businesses",
    findTheSupportYour: "Find the support your business qualifies for, and understand why.",
    grantsLoansAndTax: "Grants, loans and tax credits from governments, non-profits and private organizations across Canada, gathered in one place and explained simply. Answer five short questions to see which programs fit your business, and why, so you can make the best decision for it.",
    findMySupport: "Find my support",
    browseAllPrograms: "Browse all programs",
    about2MinutesNo: "About 2 minutes · No account needed · You decide what is saved",
    photoASmallBusiness: "Photo: a small business owner at work in their own shop",
    yourResults: "Your results",
    illustrativeExample: "Illustrative example",
    manufacturingOntario1049: "Manufacturing · Ontario · 10–49 employees",
    industrialResearchAssistanceProgram: "Industrial Research Assistance Program",
    match: "Match",
    nationalResearchCouncilCanada: "National Research Council Canada · Grant and advice",
    provinceFitsSizeFits: "Province fits · Size fits · Sector fits",
    srEdTaxIncentive: "SR&ED tax incentive",
    maybe: "Maybe",
    canadaRevenueAgencyTax: "Canada Revenue Agency · Tax credit",
    toConfirmYourBusiness: "To confirm: your business structure",
    canexportSmes: "CanExport SMEs",
    notAMatch: "Not a match",
    globalAffairsCanadaGrant: "Global Affairs Canada · Grant",
    doesNotFitThis: "Does not fit: this program is for exporting",
    madeForTheBusinesses: "Made for the businesses that keep their communities running.",
    forSmallAndMedium: "For small and medium businesses of every kind, from coast to coast.",
    photoElectricianOrCarpenter: "Photo: electrician or carpenter on a job site",
    hiringAndTraining: "Hiring and training",
    wageSubsidiesAndTraining: "Wage subsidies and training programs for new hires and apprentices.",
    photoBakeryCafOr: "Photo: bakery, café or neighbourhood shop",
    newEquipmentGoingDigital: "New equipment, going digital",
    loansAndGrantsFor: "Loans and grants for equipment, renovations and selling online.",
    photoSmallFactoryOr: "Photo: small factory or family farm",
    savingEnergyInnovating: "Saving energy, innovating",
    fundingForEnergyEfficiency: "Funding for energy-efficiency upgrades and new products or processes.",
    onePlaceToFind: "One place to find, understand and prepare.",
    step1: "Step 1",
    find: "Find",
    searchOneDirectoryOf: "Search one directory of programs by province, sector, size, type of support and goal, instead of dozens of separate websites.",
    step2: "Step 2",
    understand: "Understand",
    seeEachProgramAs: "See each program as a match, a maybe or not a match, with the reason for every criterion, so you know exactly where you stand.",
    step3: "Step 3",
    prepare: "Prepare",
    saveTheProgramsThat: "Save the programs that fit and follow a checklist of what to prepare. Your report puts it all on one page, so every conversation with your accountant, adviser or bank starts from a clear plan.",
    photoWideViewOf: "Photo: wide view of a main street with small shops, or a busy workshop floor",
    clearInformationBetterDecisions: "Clear information, better decisions.",
    weWalkYouThrough: "We walk you through each program's rules in plain words, so you know where you stand before you spend time applying. When you are ready to apply, you arrive prepared: you know what to confirm, what to gather and exactly where to go.",
    clearPublishedRules: "Clear, published rules",
    resultsFollowEachProgram: "Results follow each program's published criteria.",
    alwaysExplained: "Always explained",
    everyResultExplainsWhat: "Every result explains what fits, what to confirm and what may not apply.",
    privateByDesign: "Private by design",
    yourInformationIsSaved: "Your information is saved only when you create an account and choose to save it.",
    englishAndFrench: "English and French",
    bothLanguagesFromThe: "Both languages, from the first version.",
    seeWhichProgramsFit: "See which programs fit your business.",
    fiveQuestionsAboutTwo: "Five questions, about two minutes, no account needed.",
  },
  fr: {
    forCanadianSmallAnd: "Pour les petites et moyennes entreprises canadiennes",
    findTheSupportYour: "Trouvez l’aide à laquelle votre entreprise est admissible, et comprenez pourquoi.",
    grantsLoansAndTax: "Subventions, prêts et crédits d’impôt des gouvernements, des organismes sans but lucratif et d’organisations privées de partout au Canada, réunis en un seul endroit et expliqués simplement. Répondez à cinq courtes questions pour voir quels programmes conviennent à votre entreprise, et pourquoi, afin de prendre la meilleure décision pour elle.",
    findMySupport: "Trouver mon aide",
    browseAllPrograms: "Parcourir tous les programmes",
    about2MinutesNo: "Environ 2 minutes · Aucun compte requis · Vous décidez de ce qui est enregistré",
    photoASmallBusiness: "Photo : une personne propriétaire de petite entreprise, au travail dans son commerce",
    yourResults: "Vos résultats",
    illustrativeExample: "Exemple illustratif",
    manufacturingOntario1049: "Fabrication · Ontario · 10 à 49 employés",
    industrialResearchAssistanceProgram: "Programme d’aide à la recherche industrielle",
    match: "Correspond",
    nationalResearchCouncilCanada: "Conseil national de recherches Canada · Subvention et conseils",
    provinceFitsSizeFits: "Province, taille et secteur admissibles",
    srEdTaxIncentive: "Programme d’encouragements fiscaux RS&DE",
    maybe: "À confirmer",
    canadaRevenueAgencyTax: "Agence du revenu du Canada · Crédit d’impôt",
    toConfirmYourBusiness: "À confirmer : la structure de votre entreprise",
    canexportSmes: "CanExport PME",
    notAMatch: "Ne correspond pas",
    globalAffairsCanadaGrant: "Affaires mondiales Canada · Subvention",
    doesNotFitThis: "Ne correspond pas : ce programme vise l’exportation",
    madeForTheBusinesses: "Pensé pour les entreprises qui font vivre leur communauté.",
    forSmallAndMedium: "Pour les petites et moyennes entreprises de tous genres, d’un océan à l’autre.",
    photoElectricianOrCarpenter: "Photo : électricienne ou menuisier sur un chantier",
    hiringAndTraining: "Embauche et formation",
    wageSubsidiesAndTraining: "Subventions salariales et programmes de formation pour les nouvelles recrues et les apprentis.",
    photoBakeryCafOr: "Photo : boulangerie, café ou commerce de quartier",
    newEquipmentGoingDigital: "Équipement et virage numérique",
    loansAndGrantsFor: "Prêts et subventions pour l’équipement, les rénovations et la vente en ligne.",
    photoSmallFactoryOr: "Photo : petite usine ou ferme familiale",
    savingEnergyInnovating: "Économies d’énergie et innovation",
    fundingForEnergyEfficiency: "Financement pour l’efficacité énergétique et de nouveaux produits ou procédés.",
    onePlaceToFind: "Un seul endroit pour trouver, comprendre et se préparer.",
    step1: "Étape 1",
    find: "Trouver",
    searchOneDirectoryOf: "Cherchez dans un seul répertoire de programmes par province, secteur, taille, type d’aide et objectif, au lieu de dizaines de sites différents.",
    step2: "Étape 2",
    understand: "Comprendre",
    seeEachProgramAs: "Voyez si chaque programme correspond, est à confirmer ou ne correspond pas, avec la raison de chaque critère, pour savoir exactement où vous en êtes.",
    step3: "Étape 3",
    prepare: "Se préparer",
    saveTheProgramsThat: "Enregistrez les programmes qui vous conviennent et suivez une liste de ce qu’il faut préparer. Votre rapport réunit tout sur une seule page, pour que chaque rencontre avec votre comptable, votre conseiller ou votre banque parte d’un plan clair.",
    photoWideViewOf: "Photo : vue large d’une rue commerçante avec de petits commerces, ou d’un atelier en pleine activité",
    clearInformationBetterDecisions: "Une information claire, de meilleures décisions.",
    weWalkYouThrough: "Nous vous expliquons les règles de chaque programme en mots simples, pour savoir où vous en êtes avant de consacrer du temps à une demande. Le moment venu, vous arrivez préparé : vous savez quoi confirmer, quoi rassembler et exactement où aller.",
    clearPublishedRules: "Des règles claires et publiées",
    resultsFollowEachProgram: "Les résultats suivent les critères publiés de chaque programme.",
    alwaysExplained: "Toujours expliqué",
    everyResultExplainsWhat: "Chaque résultat explique ce qui correspond, ce qui est à confirmer et ce qui pourrait ne pas s’appliquer.",
    privateByDesign: "Confidentialité dès la conception",
    yourInformationIsSaved: "Vos renseignements sont enregistrés seulement si vous créez un compte et choisissez de les enregistrer.",
    englishAndFrench: "Français et anglais",
    bothLanguagesFromThe: "Les deux langues, dès la première version.",
    seeWhichProgramsFit: "Voyez quels programmes conviennent à votre entreprise.",
    fiveQuestionsAboutTwo: "Cinq questions, environ deux minutes, aucun compte requis.",
  },
}
