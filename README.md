# 🌱 Maple Seed Funding Guide

[![tests](https://github.com/katherinesato/maple-seed-funding-app/actions/workflows/tests.yml/badge.svg)](https://github.com/katherinesato/maple-seed-funding-app/actions/workflows/tests.yml)

> One place where Canadian small and medium-sized businesses can **find, understand and prepare for** the government and other support programs that fit them.

**Maple Seed Funding Guide** (in French: *Maple Seed – Guide de financement*) is an independent, non-commercial learning project in product design and object-oriented software engineering. It is bilingual (English for Canada, French for Québec) and is being built as a portfolio project.

Its value is simple: it gathers information that is scattered across many websites into one place and explains it in plain words, so small and medium business owners leave better informed and can make the best decision for their business.

> ⚠️ **Independent project.** Maple Seed Funding Guide is not a Government of Canada website and is not affiliated with, endorsed by or sponsored by any government, financial institution or educational institution. It does not give legal, financial or tax advice and never applies for funding on anyone's behalf. Always confirm criteria, amounts and deadlines on each program's official website.

---

## 🎨 Prototype

| Home | Find My Support results |
| --- | --- |
| ![Home page: find the support your business qualifies for, and understand why, with an example of results](docs/prototype/home.png) | ![Find My Support results grouped into programs that match, programs to confirm and programs that do not match, with the reason for each criterion](docs/prototype/find-my-support-results.png) |
| **Program details** | **Profile and saved list** |
| ![Program details page with amount, type of support, eligibility and a link to the official website](docs/prototype/program-details.png) | ![Profile page with the saved list of programs, PDF report and recommendations](docs/prototype/profile-list.png) |

**[▶ Try the interactive prototype (English and French)](https://claude.ai/artifact/QvTPqi2BYV2pCmARK6j8JT#play-15dd8cd198dd)**

*Design prototype with example programs and simplified rules, in an editorial visual style (serif headings, warm off-white background, navy and amber). It also includes the style guide, the brand record and the internal curator console. The live site uses free photos from [Unsplash](https://unsplash.com/license), credited on its About page.*

---

## 🔍 The Problem

Small and medium-sized businesses are the backbone of Canada's economy, and support for them exists at scale. Yet few small businesses use government financing, and awareness of specific programs is low.

| Finding | Figure |
| --- | --- |
| Employer businesses in Canada (Dec. 2024) | 1.10 million, 98.2% of them small (1–99 employees) |
| Share of private-sector jobs held by SMEs (2024) | 63.6% (about 8 million people) |
| Small businesses that requested government financing in 2024 | 1% (against 24% for trade credit and 9% for debt) |
| Government financing requests that were approved | 79% |
| Non-users of the Canada Small Business Financing Program who knew it existed | 16% |

Support comes from many places: federal, provincial and territorial governments, municipalities, non-profits and the private sector. The information is public, but each source uses its own words and steps.

**Reading the data honestly:** 79% of small businesses said they did not need financing in 2024, and no national figure measures how hard programs are to find. This project targets owners who *do* need support and **assumes** that finding and understanding programs is hard for them. That assumption has not been measured yet.

*Sources: ISED, Key Small Business Statistics 2025; ISED, Credit Conditions Survey 2024; ISED, Borrower Awareness and Satisfaction Study 2023–2024. Figures read in October 2026.*

### Pain points to validate

1. "I do not know which programs exist for my business."
2. "I cannot tell whether I qualify."
3. "Every program site uses its own words and steps."
4. "I do not know what to prepare before applying."
5. "A wrong guess costs time I do not have."

---

## 💡 The Solution: Find, Understand, Prepare

| Step | Feature | What it does |
| --- | --- | --- |
| **Find** | Search by Filters | A program directory with filters. MVP 1 filters by who offers the support, type of support, province or territory, words and reviewed programs only; goal, amount, sector, size, revenue, structure, owner profile and availability come when the data has them |
| **Understand** | Find My Support | Five short questions (about 2 minutes, no account needed). Programs are grouped into **Match**, **Maybe** and **Not a match**, with the reason for each criterion |
| **Prepare** | My list and PDF report | Save programs and tick off a checklist of what to prepare. The report puts it all on one page, so every conversation with an accountant, adviser or bank starts from a clear plan |

### Principles

- **Rules, not AI.** Matching follows each program's published criteria. No black box.
- **Always explained.** Every result says what fits, what to confirm and what does not.
- **Honest.** No promises, no advice; every program links to its official website.
- **Private by design.** Nothing is saved unless the user chooses. Designed with PIPEDA and Québec's Law 25 in mind.
- **Bilingual** from the first version.
- **Independent** and non-commercial.

---

## ⚙️ How the Matching Works

```text
Business profile ──► Program rules ──► Check each criterion ──► Result
(province, sector,   (published        (Fits / To confirm /      (Match / Maybe /
 size, goal,          criteria,         Does not fit)             Not a match,
 structure)           entered as data)                            with reasons)
```

- Any criterion that does not fit → **Not a match**.
- Only "to confirm" items → **Maybe**.
- Everything fits → **Match**.

Each criterion type (province, size, sector, structure, goal, revenue, and "other" for rules the questionnaire does not cover) is a subclass of an abstract `EligibilityCriterion` with its own `evaluate(profile)` method. Rules are data, so a curator can change them without changing code. Results are only as good as the rules, which is why the curator role exists.

---

## 👥 Users

| Actor | Role |
| --- | --- |
| **Visitor** | An SME owner browsing without an account |
| **Registered user** | A visitor with an account: saved list, business profile, PDF report, data export and deletion |
| **Content curator** | Imports program data and keeps eligibility rules current in an internal console. Curator accounts are invitation-only and require two-step verification |

Programs move through four statuses: **Listed** (imported from the open dataset, no eligibility criteria yet) → **Needs review** (criteria written but not yet checked, or source data changed) → **Active** (criteria checked by the curator on the official website) → **Closed**. Search shows Listed, Needs review and Active programs, each labelled with its review status; Find My Support evaluates Active programs only.

---

## 🏛️ Architecture

A three-tier web application in the Model-View-Controller style, with five subsystems:

| Subsystem | Responsibility | Use cases |
| --- | --- | --- |
| **Catalogue** | Programs, providers, filters and program pages | Search, view program details |
| **Matching** | Rule engine: evaluate a profile and group the results | Find My Support, recommendations |
| **Reporting** | PDF report in English or French | Generate PDF report |
| **Accounts** | Sign-up, consent, login, roles and access control, data export and deletion | Account, profile, list, privacy, curator login |
| **Data import** | Pipe-and-filter pipeline: download → clean → normalise → validate → store | Import program data, maintain rules |

- **Repository style** for program data: Catalogue, Matching and Reporting read the same program store.
- **Personal data is kept in a separate store** from public program data, so deleting a user touches only that store.

The full analysis (use cases, UML class, sequence and state machine diagrams, and architecture decisions) is in the design document, [`docs/01-Product-and-Software-Design.pdf`](docs/01-Product-and-Software-Design.pdf), and the diagrams alone are in [`docs/02-Software-Design-Diagrams.pdf`](docs/02-Software-Design-Diagrams.pdf).

---

## 🕒 Current Stage

| Phase | Content | Status |
| --- | --- | --- |
| Product design | Clickable prototype in English and French, redesigned in December 2026; style guide, brand and logo | ✅ Done |
| Curator console | Program catalogue, import review, rule editor, two-step login | ✅ Designed |
| Software design | 13 use cases, UML analysis model, architecture, implementation plan and MVP scope | ✅ Done |
| Project setup | Repository structure and automated tests on every commit (GitHub Actions) | ✅ Done |
| Data model check | Open dataset analysed (1,616 programs) and imported, database schema approved, class and state diagrams updated; 13 federal and Ontario programs reviewed against the eligibility model, 8 with demonstration criteria | ✅ Done |
| Object design | Classes, methods and contracts of the matching engine (Find My Support) | ✅ Approved |
| MVP 1, on a computer | Matching engine, JSON API (four routes) and the five public screens (Home, Search, Find My Support, Program details, About) in English and French, built to match the prototype; 431 automated tests | ✅ Done (1 January 2027) |
| MVP 1, published | The site on AWS (EC2), with a domain and HTTPS | ⏭️ Next (by 5 January 2027) |
| After MVP 1 | Accounts, saved list with checklist and PDF report, curator console, accessibility checks (WCAG 2.1 AA), deployed demo, case study | Later |

The scope stays small on purpose: a working, well-documented MVP matters more than covering every program. Each feature is built end to end (engine, API, screen) and tested before the next one; the catalogue stays in JSON files until MVP 1 is public, and PostgreSQL comes after. Account features shown in the prototype (Log in, saved list, PDF report) are left out of MVP 1 until accounts exist. The dated plan is in [`docs/06-Roadmap-ate-5-de-janeiro.pdf`](docs/06-Roadmap-ate-5-de-janeiro.pdf).

---

## 🛠️ Tech Stack

- **Frontend:** React 19 with TypeScript, built with Vite; React Router for the pages (French under `/fr`); fonts Newsreader and IBM Plex Sans served by the site
- **Backend:** Python with FastAPI: JSON API, rule engine, data import pipeline
- **Data:** JSON files for MVP 1; PostgreSQL after MVP 1
- **Tests:** pytest (back end) and Vitest with Testing Library (front end), 431 in all, run automatically by GitHub Actions on every commit
- **Version control:** Git and GitHub

---

## 📂 Project Structure

Folders marked *(planned)* are created when their phase starts.

```text
maple-seed-funding-app/
│
├── .github/
│   └── workflows/
│       └── tests.yml      # runs pytest and the frontend tests and build on every push
├── data/
│   ├── raw/               # source files exactly as downloaded (Business Benefits Finder, July 2025)
│   ├── curated/           # reviews.json: the curator's decisions, kept apart from the source
│   └── processed/         # programs.json, generated by the import (raw + curated)
├── docs/
│   ├── 01-…06-*.pdf       # project documents: design, diagrams, prototype, database, criteria, roadmap
│   ├── Practical Guides/  # step-by-step lessons (Portuguese)
│   ├── research/          # original research notes and older versions
│   └── prototype/         # screenshots used in this README
├── backend/
│   ├── api/               # MapleSeedApi (POST /match, GET /programs, GET /programs/{slug}, GET /questions) and one file per DTO
│   ├── services/          # one facade per use case: MatchingService, CatalogueService
│   ├── domain/            # the classes of the UML model, one file per class
│   │   ├── vocabulary.py  # the value lists (Province, Sector, Goal...)
│   │   ├── localized_text.py
│   │   ├── questionnaire.py  # the five questions, in English and French
│   │   ├── accounts/      # BusinessProfile (later User, Consent, SavedList, SavedItem)
│   │   ├── catalogue/     # Program, Provider, Region
│   │   ├── provenance/    # ProgramSource, ImportRun (today data in programs.json)
│   │   └── matching/      # EligibilityCriterion, CriterionResult, MatchResult
│   │       └── criteria/  # the seven kinds of rule and the factory criterion_from_dict
│   ├── repositories/      # ProgramRepository, ProgramFilters, the JSON and in-memory implementations
│   ├── data_import/       # reads the open dataset and writes programs.json
│   ├── tests/             # pytest: unit/ mirrors the folders above; integration/ reads real files
│   └── requirements.txt
├── frontend/              # React and TypeScript screens
│   ├── src/
│   │   ├── main.tsx       # entry point
│   │   ├── App.tsx        # the routes (React Router)
│   │   ├── pages/         # Home, Search, FindMySupport, ProgramDetails, About
│   │   ├── components/    # header, footers and the pieces of each page
│   │   ├── labels/        # the words of each page, in English and French
│   │   └── api/           # MapleSeedClient and one type per DTO of the API
│   ├── tests/             # Vitest: mirrors src/
│   └── package.json
├── database/              # (planned) migrations
├── setup.bat              # Windows: creates the virtual environment, installs and runs the tests
├── importar.bat           # Windows: runs the data import
├── LICENSE
└── README.md
```

### Running the site on your computer

1. Install Python 3.15 and Node.js 26 LTS, then run `setup.bat` once. It creates the virtual environment, installs the back-end and front-end dependencies and runs all the tests.
2. Start the API from the `backend` folder: `..\.venv\Scripts\python.exe -m uvicorn --factory api.maple_seed_api:MapleSeedApi.from_environment` (it listens on port 8000; the interactive documentation is at `http://localhost:8000/docs`).
3. In a second terminal, start the screens from the `frontend` folder: `npm.cmd run dev` (in the VS Code terminal, `npm run dev` also works).
4. Open `http://localhost:5173`. Vite passes every address that starts with `/api` to the API, so the screens and the API work together without extra settings.

### Running the data import

1. Run `setup.bat` once. It creates the virtual environment, installs the dependencies and runs the tests.
2. Run `importar.bat`, or `python -m data_import` from the `backend` folder. The import reads the newest `.xlsx` file in `data/raw/` and writes `data/processed/programs.json`.

Every program starts as **Listed**. Program and provider ids are kept between imports through a source key (provider and English title, normalized).

The curator's decisions (status, eligibility criteria, corrected support types and provider classifications) live in `data/curated/reviews.json` and are applied on every run, so a new import never overwrites a review. A program whose published text changes after it was reviewed returns to **Needs review**. Because `programs.json` is always rebuilt from `data/raw` and `data/curated`, it can be deleted and regenerated at any time. The format of the reviews file is described in [`data/curated/README.md`](data/curated/README.md).

---

## 📊 Data Sources and Licence

Maple Seed builds on open data published by the Government of Canada. Each program is checked on its official website and reviewed by a curator before it appears, so business owners can count on clear and current information. **The first version covers federal programs and programs in Ontario.**

| Source | Published by | What it is used for |
| --- | --- | --- |
| [Business Benefits Finder dataset](https://open.canada.ca/data/en/dataset/4e75337e-70d0-4ed7-92d1-3b85192ec6b1) on the Open Government Portal | Innovation, Science and Economic Development Canada (ISED) | Starting list of federal, provincial and territorial programs, including Ontario's, in English and French. Latest file: July 2025 (XLSX). |
| [Business Benefits Finder](https://ised-isde.canada.ca/site/innovation-canada/en) | ISED | The public tool built on the same data; a reference for how the government groups eligibility questions. |
| [Business programs in Ontario](https://www.ontario.ca/business) and each Ontario program page on ontario.ca | Government of Ontario | Checking Ontario programs: criteria, amounts, deadlines and status. |
| Each program's official website | The entity that offers the program | Final check before a program is shown. The date of the check is stored with the program. |

**How the data is handled**

- The dataset is a **snapshot, not a live feed**: ISED publishes a new file when needed, with no fixed schedule. Programs created after the latest file are added by hand.
- New programs from the dataset start as **Listed** and are searchable right away. A program becomes **Active**, and enters Find My Support, only after a curator writes its eligibility criteria and checks them on the official website. A program whose source data changes returns to **Needs review**.
- Ontario's Data Catalogue once listed *Ontario and Canadian business incentive programs*, but that dataset is marked "Data under review" and is not available, so Ontario programs come from the federal dataset and are checked on ontario.ca.
- Official pages are linked, not copied. Descriptions are written in plain words for this project.

**Licence and attribution:** Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada). The Government of Canada does not endorse this project.

**Current coverage:** all 1,615 programs in the dataset are searchable. Eligibility rules have been written for a first set of ten programs (eight Active and two in review), so Find My Support can be demonstrated end to end. These rules were transcribed from each official page in December 2026 as portfolio demonstration data. The design prototype uses example programs and simplified rules.

---

## 👩‍💻 Author

**Katherine Borges Sato**: independent, non-commercial learning project.
