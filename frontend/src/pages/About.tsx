import type { Language } from '../Language.ts'
import { ABOUT_LABELS } from '../labels/AboutLabels.ts'

/** What About receives. */
type AboutProps = {
  language: Language
}

/**
 * The About page, copied from the prototype (Sobre.dc.html): the project,
 * its scope, its facts and where the information comes from.
 *
 * A presentational component: it only shows text, in the language asked for.
 *
 * Args:
 *   props (AboutProps): The language of the page.
 *
 * Returns:
 *   JSX.Element: For example the About page in French.
 */
export default function About({ language }: AboutProps) {
  const t = ABOUT_LABELS[language]
  return (
    <>
      <section style={{ background: "#F8F8F6", borderBottom: "1px solid #ECECE8" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "72px 24px", boxSizing: "border-box", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "48px" }}>
          <div style={{ flex: "1 1 520px", minWidth: 0, display: "flex", flexDirection: "column", gap: "20px" }}>
            <span style={{ alignSelf: "flex-start", padding: "4px 10px", borderRadius: "6px", background: "#F1F1EE", color: "#13233D", fontSize: "12px", fontWeight: 600 }}>
              {t.independentLearningProject}
            </span>
            <h1 style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, maxWidth: "820px", fontSize: "44px", lineHeight: 1.1, fontWeight: 400, letterSpacing: "-0.015em", color: "#13233D" }}>
              {t.aboutTheProject}
            </h1>
            <p style={{ margin: 0, maxWidth: "720px", fontSize: "18px", lineHeight: 1.6, color: "#4A4F5C" }}>
              {t.mapleSeedFundingGuide}
            </p>
          </div>
          <div style={{ flex: "1 1 380px", minWidth: 0 }}>
            <img src="/photos/about.jpg" alt={t.photoASmallBusiness} style={{ width: "100%", aspectRatio: "4 / 3", background: "#E7E7E3", borderRadius: "18px", boxShadow: "0 16px 40px rgba(19,35,61,0.08)", objectFit: "cover", display: "block" }} />
          </div>
        </div>
      </section>
      <section style={{ maxWidth: "1200px", width: "100%", margin: "0 auto", padding: "64px 24px 24px", boxSizing: "border-box", display: "flex", flexWrap: "wrap", gap: "24px" }}>
        <div style={{ flex: "1 1 340px", border: "1px solid #E4E4DF", borderRadius: "14px", padding: "28px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <span style={{ width: "36px", height: "36px", borderRadius: "10px", background: "#F7EBD8", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9C5B12" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8v4l3 2" />
            </svg>
          </span>
          <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#13233D" }}>
            {t.theProblem}
          </h2>
          <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.7, color: "#3D4352" }}>
            {t.informationAboutGrantsLoans}
          </p>
          <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.7, color: "#3D4352" }}>
            {t.officialToolExists}
          </p>
        </div>
        <div style={{ flex: "1 1 340px", border: "1px solid #E4E4DF", borderRadius: "14px", padding: "28px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <span style={{ width: "36px", height: "36px", borderRadius: "10px", background: "#F7EBD8", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9C5B12" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2z" />
            </svg>
          </span>
          <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#13233D" }}>
            {t.theGoal}
          </h2>
          <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.7, color: "#3D4352" }}>
            {t.buildAndTestA}
          </p>
        </div>
        <div style={{ flex: "1 1 340px", border: "1px solid #E4E4DF", borderRadius: "14px", padding: "28px", display: "flex", flexDirection: "column", gap: "12px" }}>
          <span style={{ width: "36px", height: "36px", borderRadius: "10px", background: "#F7EBD8", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9C5B12" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M16 20v-1.5a3.5 3.5 0 0 0-3.5-3.5h-5A3.5 3.5 0 0 0 4 18.5V20M10 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM20 20v-1.5a3.5 3.5 0 0 0-2.5-3.3M15.5 4.2a3.5 3.5 0 0 1 0 6.6" />
            </svg>
          </span>
          <h2 style={{ margin: 0, fontSize: "18px", fontWeight: 700, color: "#13233D" }}>
            {t.whoItIsFor}
          </h2>
          <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.7, color: "#3D4352" }}>
            {t.ownersAndManagersOf}
          </p>
        </div>
      </section>
      <section style={{ maxWidth: "1200px", width: "100%", margin: "0 auto", padding: "40px 24px", boxSizing: "border-box", display: "flex", flexWrap: "wrap", gap: "56px" }}>
        <div style={{ flex: "1 1 420px", minWidth: 0, display: "flex", flexDirection: "column", gap: "20px" }}>
          <h2 style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, fontSize: "30px", fontWeight: 400, letterSpacing: "-0.015em", color: "#13233D", lineHeight: 1.15 }}>
            {t.mvpScope}
          </h2>
          <div style={{ display: "flex", gap: "14px" }}>
            <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#E5EFE6", display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1E5A3C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5 9-10" />
              </svg>
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "15px", fontWeight: 600, color: "#13233D" }}>
                {t.searchByFilters}
              </span>
              <span style={{ fontSize: "14px", lineHeight: 1.6, color: "#3D4352" }}>
                {t.aDirectoryWithFilters}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "14px" }}>
            <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#E5EFE6", display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1E5A3C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5 9-10" />
              </svg>
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "15px", fontWeight: 600, color: "#13233D" }}>
                {t.findMySupport}
              </span>
              <span style={{ fontSize: "14px", lineHeight: 1.6, color: "#3D4352" }}>
                {t.aFewGuidedQuestions}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "14px" }}>
            <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#E5EFE6", display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1E5A3C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5 9-10" />
              </svg>
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "15px", fontWeight: 600, color: "#13233D" }}>
                {t.programDetails}
              </span>
              <span style={{ fontSize: "14px", lineHeight: 1.6, color: "#3D4352" }}>
                {t.aPageWithAmounts}
              </span>
            </div>
          </div>
          <div style={{ display: "flex", gap: "14px" }}>
            <span style={{ width: "24px", height: "24px", borderRadius: "50%", background: "#E5EFE6", display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 auto" }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#1E5A3C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5 9-10" />
              </svg>
            </span>
            <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
              <span style={{ fontSize: "15px", fontWeight: 600, color: "#13233D" }}>
                {t.accountAndPersonalList}
              </span>
              <span style={{ fontSize: "14px", lineHeight: 1.6, color: "#3D4352" }}>
                {t.signUpWithConsent}
              </span>
            </div>
          </div>
        </div>
        <div style={{ flex: "1 1 360px", minWidth: 0, display: "flex", flexDirection: "column", gap: "16px" }}>
          <h2 style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, fontSize: "30px", fontWeight: 400, letterSpacing: "-0.015em", color: "#13233D", lineHeight: 1.15 }}>
            {t.projectFacts}
          </h2>
          <div style={{ border: "1px solid #E4E4DF", borderRadius: "14px", background: "#ffffff" }}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "16px 20px", borderBottom: "1px solid #ECECE8", fontSize: "14px" }}>
              <span style={{ color: "#4A4F5C" }}>
                {t.type}
              </span>
              <span style={{ fontWeight: 600, textAlign: "right" }}>
                {t.personalIndependentInitiative}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "16px 20px", borderBottom: "1px solid #ECECE8", fontSize: "14px" }}>
              <span style={{ color: "#4A4F5C" }}>
                {t.purpose}
              </span>
              <span style={{ fontWeight: 600, textAlign: "right" }}>
                {t.learningSoftwareDesignAnd}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "16px 20px", borderBottom: "1px solid #ECECE8", fontSize: "14px" }}>
              <span style={{ color: "#4A4F5C" }}>
                {t.author}
              </span>
              <span style={{ fontWeight: 600, textAlign: "right" }}>
                {t.authorName}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "16px 20px", borderBottom: "1px solid #ECECE8", fontSize: "14px" }}>
              <span style={{ color: "#4A4F5C" }}>
                {t.affiliation}
              </span>
              <span style={{ fontWeight: 600, textAlign: "right" }}>
                {t.independentWithNoAffiliation}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "16px 20px", borderBottom: "1px solid #ECECE8", fontSize: "14px" }}>
              <span style={{ color: "#4A4F5C" }}>
                {t.dataSource}
              </span>
              <span style={{ fontWeight: 600, textAlign: "right" }}>
                {t.openGovernmentDataFederal}
              </span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", gap: "16px", padding: "16px 20px", fontSize: "14px" }}>
              <span style={{ color: "#4A4F5C" }}>
                {t.currentStage}
              </span>
              <span style={{ padding: "3px 9px", borderRadius: "6px", background: "#F1F1EE", color: "#13233D", fontSize: "12px", fontWeight: 600 }}>
                {t.currentStageValue}
              </span>
            </div>
          </div>
        </div>
      </section>
      <section aria-labelledby="data-sources" style={{ maxWidth: "1200px", width: "100%", margin: "0 auto", padding: "24px 24px 48px", boxSizing: "border-box", display: "flex", flexDirection: "column", gap: "20px" }}>
        <h2 id="data-sources" style={{ fontFamily: "'Newsreader', Georgia, serif", margin: 0, fontSize: "30px", fontWeight: 400, letterSpacing: "-0.015em", color: "#13233D", lineHeight: 1.15 }}>
          {t.whereTheInformationComes}
        </h2>
        <p style={{ margin: 0, maxWidth: "760px", fontSize: "16px", lineHeight: 1.7, color: "#3D4352" }}>
          {t.mapleSeedBuildsOn}
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "24px" }}>
          <div style={{ flex: "1 1 300px", border: "1px solid #E4E4DF", borderRadius: "14px", padding: "26px", display: "flex", flexDirection: "column", gap: "10px", background: "#ffffff" }}>
            <span style={{ width: "32px", height: "32px", borderRadius: "10px", background: "#F7EBD8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 700, color: "#9C5B12" }}>
              {t.t1}
            </span>
            <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "#13233D" }}>
              {t.openGovernmentData}
            </h3>
            <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.7, color: "#3D4352" }}>
              {t.theBusinessBenefitsFinder}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "4px" }}>
              <a href={t.datasetUrl} target="_blank" rel="noopener" style={{ fontSize: "13px", fontWeight: 600, color: "#13233D", textDecoration: "underline", textUnderlineOffset: "3px" }}>
                {t.datasetOnTheOpen}
              </a>
              <a href={t.licenceUrl} target="_blank" rel="noopener" style={{ fontSize: "13px", fontWeight: 600, color: "#13233D", textDecoration: "underline", textUnderlineOffset: "3px" }}>
                {t.openGovernmentLicenceCanada}
              </a>
            </div>
          </div>
          <div style={{ flex: "1 1 300px", border: "1px solid #E4E4DF", borderRadius: "14px", padding: "26px", display: "flex", flexDirection: "column", gap: "10px", background: "#ffffff" }}>
            <span style={{ width: "32px", height: "32px", borderRadius: "10px", background: "#F7EBD8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 700, color: "#9C5B12" }}>
              {t.t2}
            </span>
            <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "#13233D" }}>
              {t.officialWebsites}
            </h3>
            <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.7, color: "#3D4352" }}>
              {t.eachProgramIsChecked}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "6px", marginTop: "4px" }}>
              <a href={t.benefitsFinderUrl} target="_blank" rel="noopener" style={{ fontSize: "13px", fontWeight: 600, color: "#13233D", textDecoration: "underline", textUnderlineOffset: "3px" }}>
                {t.businessBenefitsFinderIsed}
              </a>
              <a href="https://www.ontario.ca/business" target="_blank" rel="noopener" style={{ fontSize: "13px", fontWeight: 600, color: "#13233D", textDecoration: "underline", textUnderlineOffset: "3px" }}>
                {t.businessProgramsInOntario}
              </a>
            </div>
          </div>
          <div style={{ flex: "1 1 300px", border: "1px solid #E4E4DF", borderRadius: "14px", padding: "26px", display: "flex", flexDirection: "column", gap: "10px", background: "#ffffff" }}>
            <span style={{ width: "32px", height: "32px", borderRadius: "10px", background: "#F7EBD8", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px", fontWeight: 700, color: "#9C5B12" }}>
              {t.t3}
            </span>
            <h3 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: "#13233D" }}>
              {t.humanReview}
            </h3>
            <p style={{ margin: 0, fontSize: "14px", lineHeight: 1.7, color: "#3D4352" }}>
              {t.theGovernmentUpdatesThe}
            </p>
          </div>
        </div>
      </section>
      <section style={{ maxWidth: "1200px", width: "100%", margin: "0 auto", padding: "8px 24px 72px", boxSizing: "border-box" }}>
        <div style={{ display: "flex", alignItems: "flex-start", gap: "14px", padding: "20px 24px", border: "1px solid #E4E4DF", borderRadius: "12px", background: "#F1F1EE" }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#13233D" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flex: "0 0 auto", marginTop: "1px" }}>
            <path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8v.01" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            <span style={{ fontSize: "15px", fontWeight: 700, color: "#13233D" }}>
              {t.independentPlatform}
            </span>
            <span style={{ fontSize: "14px", lineHeight: 1.7, color: "#1F2633" }}>
              {t.thisIsAnIndependent}
            </span>
            <span style={{ fontSize: "12px", lineHeight: 1.6, color: "#4A4F5C" }}>
              {t.photoCredits}
            </span>
          </div>
        </div>
      </section>
    </>
  )
}
