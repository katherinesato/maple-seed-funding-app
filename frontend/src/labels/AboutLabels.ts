import type { Language } from '../Language.ts'

/**
 * The words and links of the About page, in English and French, copied from
 * the prototype (Sobre.dc.html and Sobre.fr.dc.html). Links with a French
 * version are labels too.
 *
 * Every attribute is a string named after the first words of its English
 * text, for example findTheSupportYour for the title.
 */
export type AboutLabels = {
  independentLearningProject: string
  aboutTheProject: string
  mapleSeedFundingGuide: string
  photoASmallBusiness: string
  theProblem: string
  informationAboutGrantsLoans: string
  officialToolExists: string
  theGoal: string
  buildAndTestA: string
  whoItIsFor: string
  ownersAndManagersOf: string
  mvpScope: string
  searchByFilters: string
  aDirectoryWithFilters: string
  findMySupport: string
  aFewGuidedQuestions: string
  programDetails: string
  aPageWithAmounts: string
  accountAndPersonalList: string
  signUpWithConsent: string
  projectFacts: string
  type: string
  personalIndependentInitiative: string
  purpose: string
  learningSoftwareDesignAnd: string
  author: string
  authorName: string
  affiliation: string
  independentWithNoAffiliation: string
  dataSource: string
  openGovernmentDataFederal: string
  currentStage: string
  currentStageValue: string
  whereTheInformationComes: string
  mapleSeedBuildsOn: string
  t1: string
  openGovernmentData: string
  theBusinessBenefitsFinder: string
  datasetUrl: string
  datasetOnTheOpen: string
  licenceUrl: string
  openGovernmentLicenceCanada: string
  t2: string
  officialWebsites: string
  eachProgramIsChecked: string
  benefitsFinderUrl: string
  businessBenefitsFinderIsed: string
  businessProgramsInOntario: string
  t3: string
  humanReview: string
  theGovernmentUpdatesThe: string
  independentPlatform: string
  photoCredits: string
  thisIsAnIndependent: string
}

export const ABOUT_LABELS: Record<Language, AboutLabels> = {
  en: {
    independentLearningProject: "Independent learning project",
    aboutTheProject: "About the project",
    mapleSeedFundingGuide: "Maple Seed Funding Guide is a personal, non-commercial project built to learn by doing: a single place where Canadian small and medium-sized businesses can discover government and other funding programs.",
    photoASmallBusiness: "A sunlit workshop with workbenches",
    theProblem: "The problem",
    informationAboutGrantsLoans: "Information about grants, loans and tax credits is scattered across the portals of many federal, provincial and other entities that offer support, which makes it hard for an SME to find what is available for its profile.",
    officialToolExists: "An official tool already exists, the Business Benefits Finder from Innovation Canada, and Maple Seed builds on its open data. Its focus is different: explaining, rule by rule and in plain words, why each program fits or not, and what to prepare before applying.",
    theGoal: "The goal",
    buildAndTestA: "Build and test a navigable prototype of a platform that brings programs together and guides business owners from search to a personal shortlist they can export as a report.",
    whoItIsFor: "Who it is for",
    ownersAndManagersOf: "Owners and managers of Canadian SMEs, including newcomers and early-stage businesses, who need to understand which programs make sense for their sector, size and province.",
    mvpScope: "MVP scope",
    searchByFilters: "Search by filters",
    aDirectoryWithFilters: "A directory with filters for who offers the support, type of support, sector, province, business size and more.",
    findMySupport: "Find My Support",
    aFewGuidedQuestions: "A few guided questions that explain which programs match, and why, with a checklist of what to prepare.",
    programDetails: "Program details",
    aPageWithAmounts: "A page with amounts, eligibility and a link to the official site, where applications are made.",
    accountAndPersonalList: "Account and personal list",
    signUpWithConsent: "Sign-up with consent, owner profile, saved programs, PDF report, and one-click data deletion.",
    projectFacts: "Project facts",
    type: "Type",
    personalIndependentInitiative: "Personal, independent initiative",
    purpose: "Purpose",
    learningSoftwareDesignAnd: "Learning (software design and development)",
    author: "Author",
    authorName: "Katherine Borges Sato",
    affiliation: "Affiliation",
    independentWithNoAffiliation: "Independent, with no affiliation to any government, company or educational institution",
    dataSource: "Data source",
    openGovernmentDataFederal: "Open government data (federal and Ontario), checked on official websites",
    currentStage: "Current stage",
    currentStageValue: "MVP 1 (first public version)",
    whereTheInformationComes: "Where the information comes from",
    mapleSeedBuildsOn: "Maple Seed builds on open data published by the Government of Canada. Each program is checked on its official website and reviewed by a curator before it appears, so business owners can count on clear and current information. The first version covers federal programs and programs in Ontario.",
    t1: "1",
    openGovernmentData: "Open government data",
    theBusinessBenefitsFinder: "The Business Benefits Finder dataset from Innovation, Science and Economic Development Canada (ISED) lists federal, provincial and territorial programs in English and French. Latest file: July 2025.",
    datasetUrl: "https://open.canada.ca/data/en/dataset/4e75337e-70d0-4ed7-92d1-3b85192ec6b1",
    datasetOnTheOpen: "Dataset on the Open Government Portal ↗",
    licenceUrl: "https://open.canada.ca/en/open-government-licence-canada",
    openGovernmentLicenceCanada: "Open Government Licence – Canada ↗",
    t2: "2",
    officialWebsites: "Official websites",
    eachProgramIsChecked: "Each program is checked on its provider's official page, including ontario.ca for Ontario programs. Every program shows the date of its last check.",
    benefitsFinderUrl: "https://ised-isde.canada.ca/site/innovation-canada/en",
    businessBenefitsFinderIsed: "Business Benefits Finder (ISED) ↗",
    businessProgramsInOntario: "Business programs in Ontario (ontario.ca) ↗",
    t3: "3",
    humanReview: "Human review",
    theGovernmentUpdatesThe: "The government updates the dataset from time to time. New or updated programs are marked Needs review and are published as Active once a curator has checked them. Eligibility rules are ready for a first set of ten programs, so you can try Find My Support from start to finish.",
    independentPlatform: "Independent platform",
    photoCredits: "Photos from Unsplash, by GN Group, Stefan Hiienurm, GB The Green Brand, Spencer Davis, J Dean, Daniel Thomas and Devin Berko.",
    thisIsAnIndependent: "This is an independent, non-commercial learning project. It is independent of the Government of Canada, of any educational institution and of the programs shown. The information is a helpful reference, and each program's official website remains the place to confirm details and apply.",
  },
  fr: {
    independentLearningProject: "Projet d'apprentissage indépendant",
    aboutTheProject: "À propos du projet",
    mapleSeedFundingGuide: "Maple Seed est un projet personnel et sans but lucratif, conçu pour apprendre en faisant : un lieu unique où les petites et moyennes entreprises canadiennes peuvent découvrir des programmes de financement gouvernementaux et autres.",
    photoASmallBusiness: "Un atelier ensoleillé avec des établis",
    theProblem: "Le problème",
    informationAboutGrantsLoans: "L'information sur les subventions, les prêts et les crédits d'impôt est éparpillée dans les portails de nombreux organismes fédéraux et provinciaux, ce qui complique la tâche d'une PME qui cherche ce qui est offert pour son profil.",
    officialToolExists: "Un outil officiel existe déjà, l’Outil de recherche des programmes de soutien aux entreprises d’Innovation Canada, et Maple Seed s’appuie sur ses données ouvertes. Son objectif est différent : expliquer, critère par critère et en mots simples, pourquoi chaque programme convient ou non, et ce qu’il faut préparer avant de présenter une demande.",
    theGoal: "L'objectif",
    buildAndTestA: "Concevoir et mettre à l'essai un prototype navigable d'une plateforme qui regroupe les programmes et accompagne l'entrepreneur depuis la recherche jusqu'à une liste personnelle qu'il peut exporter sous forme de rapport.",
    whoItIsFor: "À qui ça s’adresse",
    ownersAndManagersOf: "Aux propriétaires et gestionnaires de PME canadiennes, y compris les nouveaux arrivants et les entreprises en démarrage, qui doivent comprendre quels programmes conviennent à leur secteur, à leur taille et à leur province.",
    mvpScope: "Portée du MVP",
    searchByFilters: "Recherche par filtres",
    aDirectoryWithFilters: "Un répertoire avec des filtres selon l'offrant, le type d'aide, le secteur, la province, la taille de l'entreprise et plus encore.",
    findMySupport: "Trouver mon aide",
    aFewGuidedQuestions: "Quelques questions guidées qui expliquent quels programmes correspondent, et pourquoi, avec une liste de préparation.",
    programDetails: "Détails du programme",
    aPageWithAmounts: "Une page avec les montants, l'admissibilité et un lien vers le site officiel, où se font les demandes.",
    accountAndPersonalList: "Compte et liste personnelle",
    signUpWithConsent: "Inscription avec consentement, profil du propriétaire, programmes enregistrés, rapport PDF et suppression des données en un clic.",
    projectFacts: "Fiche du projet",
    type: "Type",
    personalIndependentInitiative: "Initiative personnelle et indépendante",
    purpose: "Objectif",
    learningSoftwareDesignAnd: "Apprentissage (conception et développement logiciel)",
    author: "Auteur(e)",
    authorName: "Katherine Borges Sato",
    affiliation: "Affiliation",
    independentWithNoAffiliation: "Projet indépendant, sans affiliation à un gouvernement, une entreprise ou un établissement d'enseignement",
    dataSource: "Source des données",
    openGovernmentDataFederal: "Données ouvertes du gouvernement (fédéral et Ontario), vérifiées sur les sites officiels",
    currentStage: "Étape actuelle",
    currentStageValue: "MVP 1 (première version publique)",
    whereTheInformationComes: "D'où vient l'information",
    mapleSeedBuildsOn: "Maple Seed s'appuie sur les données ouvertes publiées par le gouvernement du Canada. Chaque programme est vérifié sur son site officiel et révisé par un curateur avant d'être affiché, pour que les entrepreneurs puissent compter sur une information claire et à jour. La première version couvre les programmes fédéraux et ceux de l'Ontario.",
    t1: "1",
    openGovernmentData: "Données ouvertes du gouvernement",
    theBusinessBenefitsFinder: "Le jeu de données du Business Benefits Finder (Innovation, Sciences et Développement économique Canada, ISDE) recense des programmes fédéraux, provinciaux et territoriaux en français et en anglais. Dernier fichier : juillet 2025.",
    datasetUrl: "https://ouvert.canada.ca/data/fr/dataset/4e75337e-70d0-4ed7-92d1-3b85192ec6b1",
    datasetOnTheOpen: "Jeu de données sur le Portail du gouvernement ouvert ↗",
    licenceUrl: "https://ouvert.canada.ca/fr/licence-du-gouvernement-ouvert-canada",
    openGovernmentLicenceCanada: "Licence du gouvernement ouvert – Canada ↗",
    t2: "2",
    officialWebsites: "Sites officiels",
    eachProgramIsChecked: "Chaque programme est vérifié sur la page officielle de son offrant, dont ontario.ca pour les programmes de l'Ontario. Chaque programme affiche la date de sa dernière vérification.",
    benefitsFinderUrl: "https://ised-isde.canada.ca/site/innovation-canada/fr",
    businessBenefitsFinderIsed: "Business Benefits Finder (ISDE) ↗",
    businessProgramsInOntario: "Programmes pour les entreprises en Ontario (ontario.ca) ↗",
    t3: "3",
    humanReview: "Révision humaine",
    theGovernmentUpdatesThe: "Le gouvernement met à jour le jeu de données de temps à autre. Les programmes nouveaux ou modifiés sont marqués « À réviser » et publiés comme « Actifs » une fois vérifiés par un curateur. Les règles d'admissibilité sont prêtes pour un premier groupe de dix programmes, ce qui permet d'essayer « Trouver mon aide » du début à la fin.",
    independentPlatform: "Plateforme indépendante",
    photoCredits: "Photos d’Unsplash, par GN Group, Stefan Hiienurm, GB The Green Brand, Spencer Davis, J Dean, Daniel Thomas et Devin Berko.",
    thisIsAnIndependent: "Il s'agit d'un projet d'apprentissage indépendant et sans but lucratif. Il est indépendant du gouvernement du Canada, des établissements d'enseignement et des programmes présentés. L'information est une référence utile, et le site officiel de chaque programme demeure l'endroit où confirmer les détails et présenter une demande.",
  },
}
