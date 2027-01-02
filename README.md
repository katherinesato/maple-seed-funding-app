# 🌱 Maple Seed Funding Guide

[![tests](https://github.com/katherinesato/maple-seed-funding-app/actions/workflows/tests.yml/badge.svg)](https://github.com/katherinesato/maple-seed-funding-app/actions/workflows/tests.yml)

**Maple Seed Funding Guide** helps owners of Canadian small and medium-sized businesses find the government and other support programs that fit their business, understand why each one fits or not, and prepare before they apply. It works in English and in French (*Maple Seed – Guide de financement*).

It is an independent, non-commercial portfolio project in product design and object-oriented software engineering, built by one person from research to a working website.

> ⚠️ **Independent project.** Maple Seed Funding Guide is not a Government of Canada website and is not affiliated with, endorsed by or sponsored by any government, financial institution or educational institution. It does not give legal, financial or tax advice and never applies for funding on anyone's behalf. Each program's official website always has the final word on criteria, amounts and deadlines.

## Contents

1. [What it looks like](#-what-it-looks-like)
2. [The problem](#-the-problem)
3. [Why another tool?](#-why-another-tool)
4. [What Maple Seed does](#-what-maple-seed-does)
5. [How the matching works](#-how-the-matching-works)
6. [Where the data comes from](#-where-the-data-comes-from)
7. [Where the project stands](#-where-the-project-stands)
8. [How it is built](#-how-it-is-built)
9. [Running it on your computer](#-running-it-on-your-computer)
10. [Project documents](#-project-documents)

---

## 🖼️ What it looks like

| Home | Find My Support: results |
| --- | --- |
| ![Home page: find the support your business qualifies for, and understand why](docs/screenshots/home.png) | ![Find My Support results: programs that match, with a reason for every criterion](docs/screenshots/find-my-support-results.png) |
| **Search** | **Program details** |
| ![Program directory with filters for who offers the support, type of support and province](docs/screenshots/search.png) | ![Program page with the type of support, who offers it, its rules and a link to the official website](docs/screenshots/program-details.png) |

These are screenshots of the working site (MVP 1). The screens were first designed as a clickable prototype in English and French, which also shows the features planned after MVP 1 (accounts, a saved list and a PDF report): **[▶ try the interactive prototype](https://claude.ai/artifact/QvTPqi2BYV2pCmARK6j8JT#play-15dd8cd198dd)**.

---

## 🔍 The problem

Small and medium-sized businesses are the backbone of Canada's economy, and there is a lot of support for them: grants, loans, tax credits, wage subsidies and advice, offered by federal, provincial and territorial governments, municipalities, non-profits and the private sector. Yet few small businesses use government financing, and few know the programs by name.

| Finding | Figure |
| --- | --- |
| Employer businesses in Canada (Dec. 2024) | 1.10 million, 98.2% of them small (1–99 employees) |
| Share of private-sector jobs held by SMEs (2024) | 63.6% (about 8 million people) |
| Small businesses that requested government financing in 2024 | 1% (against 24% for trade credit and 9% for debt) |
| Government financing requests that were approved | 79% |
| Non-users of the Canada Small Business Financing Program who knew it existed | 16% |

*Sources: ISED, Key Small Business Statistics 2025; ISED, Credit Conditions Survey 2024; ISED, Borrower Awareness and Satisfaction Study 2023–2024. Figures read in October 2026.*

These numbers need an honest reading. Most small businesses (79% in 2024) said they did not need financing, and no national figure measures how hard programs are to find. This project is for the owners who *do* need support, and it **assumes**, without having measured it yet, that finding and understanding programs is hard for them. These are the pain points to test with business owners:

1. "I do not know which programs exist for my business."
2. "I cannot tell whether I qualify."
3. "Every program uses its own words and steps."
4. "I do not know what to prepare before applying."
5. "A wrong guess costs time I do not have."

---

## 🧭 Why another tool?

Canada already has an official tool for this. The [Business Benefits Finder](https://innovation.ised-isde.canada.ca/s/?language=en_CA), from Innovation Canada, builds a tailored list of government programs in a few minutes, and Maple Seed is built on its open data.

Maple Seed takes a different focus. Instead of a list, it explains, criterion by criterion and in plain words, why each program fits, may fit or does not fit a business, and what to prepare before applying. The assumption, still to be tested with business owners, is that this explanation helps people who find the official information hard to compare, since each program uses its own words and steps.

Maple Seed does not replace the official sources. Every program links to its official page, which always has the final word.

---

## 💡 What Maple Seed does

The site follows three steps: **find, understand, prepare**.

| Step | Feature | What the owner gets |
| --- | --- | --- |
| **Find** | **Search** | A directory of all 1,615 programs, filtered by who offers the support, type of support, province or territory, and words. Programs whose rules are not yet reviewed are clearly labelled. |
| **Understand** | **Find My Support** | Five short questions (about two minutes, no account). The programs come back in three groups, **Match**, **Maybe** and **Not a match**, with a reason for every rule: ✓ fits, ? to confirm, – does not fit. |
| **Prepare** | **Before you apply** and **Program details** | A checklist of what to gather, and a page for each program with its description, its rules and a link to apply on the official website. |

Five principles guide every screen:

- **Rules, not AI.** Results follow each program's published criteria, so every result can be explained.
- **Always explained.** Every result says what fits, what to confirm and what does not.
- **Honest.** No promises and no advice; the official website has the final word.
- **Private by design.** Answers stay in the browser tab; nothing is saved on a server. Designed with PIPEDA and Québec's Law 25 in mind.
- **Bilingual** from the first version, in English and French.

---

## ⚙️ How the matching works

```text
Business profile ──► Program rules ──► Check each rule ──► Result
(province, sector,   (published        (fits / to confirm /  (Match / Maybe /
 size, goal,          criteria,         does not fit)         Not a match,
 structure)           stored as data)                         with the reasons)
```

- One rule that does not fit → **Not a match**.
- No rule against, but something to confirm → **Maybe**.
- Every rule fits → **Match**.

Some rules cannot be answered by five questions, such as the owner's age or an application deadline. They are shown apart, as **"confirm before applying"**, and never change the group.

In the code, each kind of rule (province, sector, size, revenue, structure, goal, and "other") is a subclass of an abstract `EligibilityCriterion` with its own `evaluate(profile)` method: the Strategy pattern. Because rules are data, a curator can add or correct them without changing the code. The results are only as good as the rules, which is why every rule is checked on the program's official page.

---

## 📊 Where the data comes from

| Source | Published by | Used for |
| --- | --- | --- |
| [Business Benefits Finder dataset](https://open.canada.ca/data/en/dataset/4e75337e-70d0-4ed7-92d1-3b85192ec6b1) on the Open Government Portal | Innovation, Science and Economic Development Canada (ISED) | The list of federal, provincial and territorial programs, in English and French (latest file: July 2025) |
| [Business programs in Ontario](https://www.ontario.ca/business) | Government of Ontario | Checking Ontario programs |
| Each program's official website | The entity that offers the program | Writing and checking its eligibility rules |

An import script reads the government file and writes the catalogue (`data/processed/programs.json`). The curator's decisions (eligibility rules, corrected categories and statuses) live in a separate file (`data/curated/reviews.json`) and are applied on every import, so a new government file never erases a review.

Each program has a status:

- **Listed:** imported, searchable, no eligibility rules yet.
- **Needs review:** rules written but not checked, or the government text changed since the last check.
- **Active:** rules checked on the official website; only these programs enter Find My Support.
- **Closed:** no longer offered, hidden from search.

**Current coverage:** all 1,615 programs are searchable. Eligibility rules have been written for a first set of ten federal and Ontario programs (eight Active and two in review), transcribed from their official pages in December 2026 as demonstration data, so Find My Support works from start to finish.

**Licence and attribution:** contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada). The Government of Canada does not endorse this project. Photos on the site are from [Unsplash](https://unsplash.com/license), credited on the About page.

---

## 🕒 Where the project stands

| Phase | What was done | Status |
| --- | --- | --- |
| Product design | Research, 13 use cases, a clickable prototype in English and French, style guide and brand | ✅ Done |
| Software design | UML analysis model, architecture, database schema, object design of the matching engine | ✅ Done |
| Data | Open dataset analysed and imported (1,615 programs); ten programs with eligibility rules | ✅ Done |
| MVP 1 on a computer | Matching engine, JSON API and the five public screens, built to match the prototype, with automated tests | ✅ Done (1 January 2027) |
| MVP 1 online | The site published on AWS (EC2), with a domain and HTTPS | ⏭️ Next (by 5 January 2027) |
| After MVP 1 | Accounts, saved list and PDF report, curator console, PostgreSQL, full accessibility review (WCAG 2.1 AA) | Later |

Each feature was built end to end (domain, API, screen) and tested before the next one. The dated plan is in [`docs/06-Roadmap-ate-5-de-janeiro.pdf`](docs/06-Roadmap-ate-5-de-janeiro.pdf).

---

## 🏗️ How it is built

A web application in layers, where every request crosses them in one direction and each layer has one job:

```text
Browser ── React screens (TypeScript)
   │  HTTP and JSON (/api)
   ▼
API ── FastAPI routes: POST /match, GET /programs, GET /programs/{slug}, GET /questions
   ▼
Services ── MatchingService, CatalogueService  (one door per use case)
   ▼
Domain ── Program, EligibilityCriterion and its seven kinds of rule, MatchResult…  (plain Python)
   ▼
Data access ── ProgramRepository  (today reads programs.json; PostgreSQL later)
```

| Part | Technology |
| --- | --- |
| Screens | React 19 with TypeScript, built with Vite; React Router for the pages (French under `/fr`); fonts served by the site |
| API and domain | Python 3.15 with FastAPI and Pydantic |
| Data | JSON files for MVP 1; PostgreSQL after MVP 1 |
| Tests | pytest (347) and Vitest with Testing Library (86), run by GitHub Actions on every push |

**Design patterns used:** Strategy (the kinds of rule), Repository (data access behind an interface), Facade (one service per use case), Controller (the API routes), Data Transfer Objects (the JSON contract), Gateway (`MapleSeedClient` in the screens), Adapter (the data import) and dependency injection throughout, so every part can be tested without a server or a file.

**Conventions:** one class, component or type per file, named after it; every function has a docstring with an example; tests mirror the source folders.

```text
maple-seed-funding-app/
├── backend/
│   ├── api/            # FastAPI routes and one file per DTO
│   ├── services/       # MatchingService, CatalogueService
│   ├── domain/         # the classes of the UML model
│   ├── repositories/   # ProgramRepository and its implementations
│   ├── data_import/    # reads the government file, writes programs.json
│   └── tests/          # unit/ mirrors the folders above; integration/ reads the real data
├── frontend/
│   ├── src/            # pages/, components/, labels/ (words in EN and FR), api/
│   ├── public/photos/  # the photos of the site
│   └── tests/          # mirrors src/
├── data/               # raw/ (government file), curated/ (reviews), processed/ (catalogue)
├── docs/               # project documents and screenshots
├── .github/workflows/  # tests on every push
├── setup.bat           # Windows: installs everything and runs all the tests
└── importar.bat        # Windows: runs the data import
```

---

## 💻 Running it on your computer

You need Python 3.15 and Node.js 26 LTS. The scripts are for Windows.

1. Run `setup.bat` once. It creates the Python virtual environment, installs the back-end and front-end dependencies and runs all the tests.
2. Start the API from the `backend` folder:
   `..\.venv\Scripts\python.exe -m uvicorn --factory api.maple_seed_api:MapleSeedApi.from_environment`
   It listens on port 8000; its interactive documentation is at `http://localhost:8000/docs`.
3. In a second terminal, start the screens from the `frontend` folder: `npm.cmd run dev`.
4. Open `http://localhost:5173`. The screens pass every address that starts with `/api` to the API, so the two work together with no extra setting.

To rebuild the catalogue from the government file, run `importar.bat` (or `python -m data_import` from the `backend` folder). It reads the newest `.xlsx` file in `data/raw/`, applies `data/curated/reviews.json` and writes `data/processed/programs.json`. The format of the reviews file is described in [`data/curated/README.md`](data/curated/README.md).

---

## 📚 Project documents

| Document | Content |
| --- | --- |
| [`01-Product-and-Software-Design.pdf`](docs/01-Product-and-Software-Design.pdf) | The full design document: problem, users, use cases, UML models, architecture and decisions |
| [`02-Software-Design-Diagrams.pdf`](docs/02-Software-Design-Diagrams.pdf) | The diagrams alone, explained step by step |
| [`03-Prototype-Screens-EN-FR.pdf`](docs/03-Prototype-Screens-EN-FR.pdf) | Every prototype screen in English and French |
| [`04-Proposta-do-Banco-de-Dados.pdf`](docs/04-Proposta-do-Banco-de-Dados.pdf) | The database schema proposal (Portuguese) |
| [`05-Planilha-de-Criterios-dos-Programas.pdf`](docs/05-Planilha-de-Criterios-dos-Programas.pdf) | The eligibility rules of the first programs (Portuguese) |
| [`06-Roadmap-ate-5-de-janeiro.pdf`](docs/06-Roadmap-ate-5-de-janeiro.pdf) | The dated plan up to the first public version (Portuguese) |

---

## 👩‍💻 Author

**Katherine Borges Sato**. Independent, non-commercial learning project, released under the [MIT License](LICENSE).
