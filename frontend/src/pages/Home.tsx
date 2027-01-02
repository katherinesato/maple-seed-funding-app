import { Link } from 'react-router'
import type { Language } from '../Language.ts'
import { localePath } from '../localePath.ts'
import { HOME_LABELS } from '../labels/HomeLabels.ts'

/** What Home receives. */
type HomeProps = {
  language: Language
}

/**
 * The Home page, copied from the prototype (Main.dc.html): the promise, the
 * example of results over the photo, the three kinds of business, the three
 * steps, the principles and the final call. The grey boxes keep the
 * "Photo: ..." text until the photos are chosen.
 *
 * A presentational component: it only shows text, in the language asked for.
 *
 * Args:
 *   props (HomeProps): The language of the page.
 *
 * Returns:
 *   JSX.Element: For example the Home page in French.
 */
export default function Home({ language }: HomeProps) {
  const t = HOME_LABELS[language]
  return (
    <>
      <section style={{ maxWidth: "1200px", margin: "0 auto", padding: "72px 32px 96px", display: "flex", flexWrap: "wrap", gap: "64px", alignItems: "center" }}>
        <div style={{ flex: "1 1 520px", minWidth: 0 }}>
          <p style={{ margin: "0 0 20px", fontSize: "14px", letterSpacing: "0.08em", textTransform: "uppercase", color: "#9C5B12", fontWeight: 600 }}>
            {t.forCanadianSmallAnd}
          </p>
          <h1 style={{ margin: 0, fontFamily: "'Newsreader', Georgia, serif", fontWeight: 400, fontSize: "64px", lineHeight: 1.05, letterSpacing: "-0.02em" }}>
            {t.findTheSupportYour}
          </h1>
          <p style={{ margin: "28px 0 0", fontSize: "19px", color: "#3D4352", maxWidth: "540px" }}>
            {t.grantsLoansAndTax}
          </p>
          <div style={{ marginTop: "40px", display: "flex", flexWrap: "wrap", alignItems: "center", gap: "24px" }}>
            <Link to={localePath(language, '/find-my-support')} style={{ background: "#13233D", color: "#F8F8F6", textDecoration: "none", padding: "16px 28px", borderRadius: "10px", fontWeight: 500, fontSize: "16px" }}>
              {t.findMySupport}
            </Link>
            <Link to={localePath(language, '/search')} style={{ fontSize: "16px", textUnderlineOffset: "4px" }}>
              {t.browseAllPrograms}
            </Link>
          </div>
          <p style={{ margin: "28px 0 0", fontSize: "14px", color: "#5C5A55" }}>
            {t.about2MinutesNo}
          </p>
        </div>
        <div style={{ flex: "1 1 460px", minWidth: 0, position: "relative", marginBottom: "72px" }}>
          <div data-picture-slot="" style={{ width: "100%", aspectRatio: "4 / 5", background: "#E7E7E3", borderRadius: "18px", boxShadow: "0 16px 40px rgba(19,35,61,0.08)", display: "flex", alignItems: "flex-start", justifyContent: "flex-end", boxSizing: "border-box", padding: "28px", textAlign: "right", color: "#5C5A55", fontSize: "15px" }}>
            {t.photoASmallBusiness}
          </div>
          <div style={{ position: "absolute", left: "-48px", bottom: "-72px", width: "min(390px, calc(100% + 24px))", boxSizing: "border-box", background: "#FFFFFF", border: "1px solid #E4E4DF", borderRadius: "14px", padding: "26px 30px", boxShadow: "0 24px 60px rgba(19,35,61,0.16)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: "12px", borderBottom: "1px solid #E7E7E3", paddingBottom: "16px" }}>
              <span style={{ fontFamily: "'Newsreader', Georgia, serif", fontSize: "24px" }}>
                {t.yourResults}
              </span>
              <span style={{ fontSize: "12px", color: "#5C5A55", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                {t.illustrativeExample}
              </span>
            </div>
            <p style={{ margin: "14px 0 6px", fontSize: "14px", color: "#4A4F5C" }}>
              {t.manufacturingOntario1049}
            </p>
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ padding: "14px 0", borderBottom: "1px solid #E7E7E3" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                  <strong style={{ fontWeight: 600 }}>
                    {t.industrialResearchAssistanceProgram}
                  </strong>
                  <span style={{ fontSize: "13px", color: "#1E5A3C", fontWeight: 600, whiteSpace: "nowrap" }}>
                    {t.match}
                  </span>
                </div>
                <div style={{ fontSize: "14px", color: "#4A4F5C" }}>
                  {t.nationalResearchCouncilCanada}
                </div>
                <div style={{ fontSize: "14px", color: "#3D4352", marginTop: "6px" }}>
                  {t.provinceFitsSizeFits}
                </div>
              </div>
              <div style={{ padding: "14px 0", borderBottom: "1px solid #E7E7E3" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                  <strong style={{ fontWeight: 600 }}>
                    {t.srEdTaxIncentive}
                  </strong>
                  <span style={{ fontSize: "13px", color: "#8A4E0E", fontWeight: 600, whiteSpace: "nowrap" }}>
                    {t.maybe}
                  </span>
                </div>
                <div style={{ fontSize: "14px", color: "#4A4F5C" }}>
                  {t.canadaRevenueAgencyTax}
                </div>
                <div style={{ fontSize: "14px", color: "#3D4352", marginTop: "6px" }}>
                  {t.toConfirmYourBusiness}
                </div>
              </div>
              <div style={{ padding: "14px 0 4px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", gap: "12px" }}>
                  <strong style={{ fontWeight: 600 }}>
                    {t.canexportSmes}
                  </strong>
                  <span style={{ fontSize: "13px", color: "#4A4F5C", fontWeight: 600, whiteSpace: "nowrap" }}>
                    {t.notAMatch}
                  </span>
                </div>
                <div style={{ fontSize: "14px", color: "#4A4F5C" }}>
                  {t.globalAffairsCanadaGrant}
                </div>
                <div style={{ fontSize: "14px", color: "#3D4352", marginTop: "6px" }}>
                  {t.doesNotFitThis}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section style={{ maxWidth: "1200px", margin: "0 auto", padding: "40px 32px 104px" }}>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "24px", marginBottom: "44px" }}>
          <h2 style={{ margin: 0, fontFamily: "'Newsreader', Georgia, serif", fontWeight: 400, fontSize: "42px", lineHeight: 1.15, letterSpacing: "-0.01em", maxWidth: "640px" }}>
            {t.madeForTheBusinesses}
          </h2>
          <p style={{ margin: 0, color: "#3D4352", maxWidth: "380px" }}>
            {t.forSmallAndMedium}
          </p>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: "28px" }}>
          <figure style={{ margin: 0 }}>
            <div data-picture-slot="" style={{ width: "100%", aspectRatio: "3 / 4", background: "#E7E7E3", borderRadius: "14px", boxShadow: "0 16px 40px rgba(19,35,61,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "#5C5A55", fontSize: "14px" }}>
              {t.photoElectricianOrCarpenter}
            </div>
            <figcaption style={{ marginTop: "16px" }}>
              <strong style={{ display: "block", fontWeight: 600 }}>
                {t.hiringAndTraining}
              </strong>
              <span style={{ fontSize: "15px", color: "#3D4352" }}>
                {t.wageSubsidiesAndTraining}
              </span>
            </figcaption>
          </figure>
          <figure style={{ margin: 0 }}>
            <div data-picture-slot="" style={{ width: "100%", aspectRatio: "3 / 4", background: "#E7E7E3", borderRadius: "14px", boxShadow: "0 16px 40px rgba(19,35,61,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "#5C5A55", fontSize: "14px" }}>
              {t.photoBakeryCafOr}
            </div>
            <figcaption style={{ marginTop: "16px" }}>
              <strong style={{ display: "block", fontWeight: 600 }}>
                {t.newEquipmentGoingDigital}
              </strong>
              <span style={{ fontSize: "15px", color: "#3D4352" }}>
                {t.loansAndGrantsFor}
              </span>
            </figcaption>
          </figure>
          <figure style={{ margin: 0 }}>
            <div data-picture-slot="" style={{ width: "100%", aspectRatio: "3 / 4", background: "#E7E7E3", borderRadius: "14px", boxShadow: "0 16px 40px rgba(19,35,61,0.08)", display: "flex", alignItems: "center", justifyContent: "center", color: "#5C5A55", fontSize: "14px" }}>
              {t.photoSmallFactoryOr}
            </div>
            <figcaption style={{ marginTop: "16px" }}>
              <strong style={{ display: "block", fontWeight: 600 }}>
                {t.savingEnergyInnovating}
              </strong>
              <span style={{ fontSize: "15px", color: "#3D4352" }}>
                {t.fundingForEnergyEfficiency}
              </span>
            </figcaption>
          </figure>
        </div>
      </section>
      <section style={{ borderTop: "1px solid #E4E4DF", borderBottom: "1px solid #E4E4DF", background: "#F1F1EE" }}>
        <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "88px 32px" }}>
          <h2 style={{ margin: "0 0 56px", fontFamily: "'Newsreader', Georgia, serif", fontWeight: 400, fontSize: "42px", lineHeight: 1.15, letterSpacing: "-0.01em", maxWidth: "680px" }}>
            {t.onePlaceToFind}
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "48px" }}>
            <div style={{ flex: "1 1 280px" }}>
              <div style={{ fontSize: "13px", letterSpacing: "0.08em", textTransform: "uppercase", color: "#9C5B12", fontWeight: 600, lineHeight: 1, paddingTop: "14px", borderTop: "2px solid #9C5B12", display: "inline-block" }}>
                {t.step1}
              </div>
              <h3 style={{ margin: "18px 0 10px", fontSize: "20px", fontWeight: 600 }}>
                {t.find}
              </h3>
              <p style={{ margin: 0, color: "#3D4352" }}>
                {t.searchOneDirectoryOf}
              </p>
            </div>
            <div style={{ flex: "1 1 280px" }}>
              <div style={{ fontSize: "13px", letterSpacing: "0.08em", textTransform: "uppercase", color: "#9C5B12", fontWeight: 600, lineHeight: 1, paddingTop: "14px", borderTop: "2px solid #9C5B12", display: "inline-block" }}>
                {t.step2}
              </div>
              <h3 style={{ margin: "18px 0 10px", fontSize: "20px", fontWeight: 600 }}>
                {t.understand}
              </h3>
              <p style={{ margin: 0, color: "#3D4352" }}>
                {t.seeEachProgramAs}
              </p>
            </div>
            <div style={{ flex: "1 1 280px" }}>
              <div style={{ fontSize: "13px", letterSpacing: "0.08em", textTransform: "uppercase", color: "#9C5B12", fontWeight: 600, lineHeight: 1, paddingTop: "14px", borderTop: "2px solid #9C5B12", display: "inline-block" }}>
                {t.step3}
              </div>
              <h3 style={{ margin: "18px 0 10px", fontSize: "20px", fontWeight: 600 }}>
                {t.prepare}
              </h3>
              <p style={{ margin: 0, color: "#3D4352" }}>
                {t.saveTheProgramsThat}
              </p>
            </div>
          </div>
        </div>
      </section>
      <section style={{ width: "100%" }}>
        <div data-picture-slot="" style={{ width: "100%", height: "440px", background: "#E7E7E3", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", padding: "24px", textAlign: "center", color: "#5C5A55", fontSize: "15px" }}>
          {t.photoWideViewOf}
        </div>
      </section>
      <section style={{ maxWidth: "1200px", margin: "0 auto", padding: "96px 32px", display: "flex", flexWrap: "wrap", gap: "64px" }}>
        <div style={{ flex: "1 1 360px" }}>
          <h2 style={{ margin: 0, fontFamily: "'Newsreader', Georgia, serif", fontWeight: 400, fontSize: "42px", lineHeight: 1.15, letterSpacing: "-0.01em" }}>
            {t.clearInformationBetterDecisions}
          </h2>
          <p style={{ margin: "20px 0 0", color: "#3D4352", maxWidth: "420px" }}>
            {t.weWalkYouThrough}
          </p>
        </div>
        <div style={{ flex: "2 1 560px", display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 0, borderTop: "1px solid #E4E4DF" }}>
          <div style={{ padding: "28px 28px 28px 0", borderBottom: "1px solid #E4E4DF" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: "17px", fontWeight: 600 }}>
              {t.clearPublishedRules}
            </h3>
            <p style={{ margin: 0, fontSize: "15px", color: "#3D4352" }}>
              {t.resultsFollowEachProgram}
            </p>
          </div>
          <div style={{ padding: "28px 0 28px 28px", borderBottom: "1px solid #E4E4DF", borderLeft: "1px solid #E4E4DF" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: "17px", fontWeight: 600 }}>
              {t.alwaysExplained}
            </h3>
            <p style={{ margin: 0, fontSize: "15px", color: "#3D4352" }}>
              {t.everyResultExplainsWhat}
            </p>
          </div>
          <div style={{ padding: "28px 28px 28px 0", borderBottom: "1px solid #E4E4DF" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: "17px", fontWeight: 600 }}>
              {t.privateByDesign}
            </h3>
            <p style={{ margin: 0, fontSize: "15px", color: "#3D4352" }}>
              {t.yourInformationIsSaved}
            </p>
          </div>
          <div style={{ padding: "28px 0 28px 28px", borderBottom: "1px solid #E4E4DF", borderLeft: "1px solid #E4E4DF" }}>
            <h3 style={{ margin: "0 0 8px", fontSize: "17px", fontWeight: 600 }}>
              {t.englishAndFrench}
            </h3>
            <p style={{ margin: 0, fontSize: "15px", color: "#3D4352" }}>
              {t.bothLanguagesFromThe}
            </p>
          </div>
        </div>
      </section>
      <section style={{ maxWidth: "1200px", margin: "0 auto", padding: "0 32px 96px" }}>
        <div style={{ background: "#13233D", color: "#F8F8F6", borderRadius: "18px", boxShadow: "0 16px 40px rgba(19,35,61,0.08)", padding: "56px", display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: "32px" }}>
          <div style={{ flex: "1 1 480px" }}>
            <h2 style={{ margin: 0, fontFamily: "'Newsreader', Georgia, serif", fontWeight: 400, fontSize: "38px", lineHeight: 1.15 }}>
              {t.seeWhichProgramsFit}
            </h2>
            <p style={{ margin: "14px 0 0", color: "#D6D2C8" }}>
              {t.fiveQuestionsAboutTwo}
            </p>
          </div>
          <Link to={localePath(language, '/find-my-support')} style={{ background: "#F8F8F6", color: "#13233D", textDecoration: "none", padding: "16px 28px", borderRadius: "10px", fontWeight: 500 }}>
            {t.findMySupport}
          </Link>
        </div>
      </section>
    </>
  )
}
