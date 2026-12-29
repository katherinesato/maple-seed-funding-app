"""Import of the Business Benefits Finder open dataset (ISED).

Classes in this file (2): ReviewError and ImportReport. The rest of the
module is plain functions.

The module reads the XLSX file published on the Open Government Portal and
writes data/processed/programs.json in the structure of the approved logical
schema (see "Maple Seed: proposta de esquema do banco de dados").

The import is a pipe-and-filter process, as described in the design document:

    read -> clean -> normalise -> reconcile -> write

Each step is a plain function so that it can be tested without the source file.

Curator decisions (status, criteria, corrected support types, provider
classifications) are kept in data/curated/reviews.json and applied on every
run, so a new import never overwrites a review.
"""

from __future__ import annotations

import hashlib
import json
import re
import unicodedata
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

from domain.catalogue.region import REGIONS

SOURCE_NAME = "Business Benefits Finder (ISED)"
SOURCE_URL = "https://open.canada.ca/data/en/dataset/4e75337e-70d0-4ed7-92d1-3b85192ec6b1"
LICENCE = "Open Government Licence - Canada"

# ---------------------------------------------------------------------------
# Regions
# ---------------------------------------------------------------------------

# The region table (REGIONS) lives in domain/catalogue/region.py, so the import and
# the matching engine share one copy of it.

# Government names as they appear in the dataset -> (level, region code)
GOVERNMENTS = {
    "government of canada": ("federal", "CA"),
    "government of alberta": ("provincial", "AB"),
    "government of british columbia": ("provincial", "BC"),
    "government of manitoba": ("provincial", "MB"),
    "government of new brunswick": ("provincial", "NB"),
    "government of newfoundland and labrador": ("provincial", "NL"),
    "government of nova scotia": ("provincial", "NS"),
    "government of ontario": ("provincial", "ON"),
    "government of prince edward island": ("provincial", "PE"),
    "gouvernement du quebec": ("provincial", "QC"),
    "government of quebec": ("provincial", "QC"),
    "government of saskatchewan": ("provincial", "SK"),
    "government of the northwest territories": ("territorial", "NT"),
    "government of northwest territories": ("territorial", "NT"),
    "government of nunavut": ("territorial", "NU"),
    "government of yukon": ("territorial", "YT"),
}

# Entities whose programs cover a narrower or wider area than their
# government's jurisdiction (regional development agencies, for example).
PROGRAM_REGION_OVERRIDES = {
    "federal economic development agency for southern ontario": ["ON-SOUTH"],
    "federal economic development agency for northern ontario": ["ON-NORTH"],
    "northern ontario heritage fund corporation": ["ON-NORTH"],
    "atlantic canada opportunities agency": ["NB", "NL", "NS", "PE"],
    "canada economic development for quebec regions": ["QC"],
    "prairies economic development canada": ["AB", "MB", "SK"],
    "pacific economic development canada": ["BC"],
    "canadian northern economic development agency": ["NT", "NU", "YT"],
}

# ---------------------------------------------------------------------------
# Support types (categories of the Business Benefits Finder)
# ---------------------------------------------------------------------------

SUPPORT_TYPES = [
    "grants_and_funding",
    "loans_and_capital",
    "tax_credits",
    "wage_subsidies_and_internships",
    "expert_advice",
    "partnerships_and_collaboration",
    "researchers_and_facilities",
    "tariff_related_support",
    "other_support",
]

# Rules are tried in order; the first match wins. Order matters: a wage
# subsidy is also "funding", so the more specific rule comes first.
SUPPORT_TYPE_RULES = [
    ("tariff_related_support", r"\btariffs?\b|\bcountermeasures?\b"),
    ("tax_credits", r"\btax (credit|incentive|deduction|rebate|exemption)s?\b|\brefundable credit\b"),
    ("wage_subsidies_and_internships", r"\bwage subsid|\bintern(s|ship|ships)?\b|\bhir(e|ing)\b|\bco-?op students?\b|\bapprentic|\bsummer jobs?\b|\bwork placements?\b|\byouth employment\b"),
    ("loans_and_capital", r"\bloans?\b|\bline of credit\b|\bequity\b|\bventure capital\b|\brepayable\b|\bloan guarantees?\b"),
    ("grants_and_funding", r"\bgrants?\b|\bfunding\b|\bcontributions?\b|\bfinancial (assistance|support)\b|\bsubsid|\bvouchers?\b|\brebates?\b|\bcost[- ]shar|\bfinancing\b|\bfunds?\b|\bmoney\b|\bpayments?\b"),
    ("researchers_and_facilities", r"\bresearchers?\b|\bfacilit(y|ies)\b|\blaborator(y|ies)\b|\blabs?\b|\btesting\b"),
    ("partnerships_and_collaboration", r"\bpartner(s|ship|ships|ing)?\b|\bcollaborat|\bnetworks?\b|\bconnect\b"),
    ("expert_advice", r"\badvi(ce|sory|sors?)\b|\bmentor|\bcoach|\bguidance\b|\bconsult|\bexpertise\b|\bworkshops?\b|\btraining\b"),
]


def detect_support_type(summary: str | None, details: str | None = None) -> str:
    """Suggest the support type of a program from its English text.

    The short description is tried first because it names the support in a few
    words ("Loan to grow a business"); the title and long description are the
    fallback. The rules in SUPPORT_TYPE_RULES are tried in order and the first
    match wins.

    Args:
        summary: The short description in English, or None.
        details: The title and long description in English, or None.

    Returns:
        str: One of SUPPORT_TYPES, for example "loans_and_capital".
        "other_support" when no rule matches.
    """
    for text in (summary, details):
        t = (text or "").lower()
        for kind, pattern in SUPPORT_TYPE_RULES:
            if re.search(pattern, t):
                return kind
    return "other_support"


# ---------------------------------------------------------------------------
# Normalisation and keys
# ---------------------------------------------------------------------------


def clean(value) -> str | None:
    """Tidy the value of one spreadsheet cell.

    Args:
        value: The raw cell value (text, number or None).

    Returns:
        str | None: The text without spaces at the ends and with single spaces
        inside, for example "  Grants   for  SMEs " becomes "Grants for SMEs".
        None when the cell is empty.
    """
    if value is None:
        return None
    text = " ".join(str(value).split())
    return text or None


def normalize(text: str | None) -> str:
    """Reduce a text to a form that ignores case, accents and spacing.

    Used to build the keys that recognise the same program or provider in two
    versions of the file.

    Args:
        text: Any text, or None.

    Returns:
        str: Lowercase text without accents and with single spaces, for example
        "Gouvernement du  Québec" becomes "gouvernement du quebec".
        An empty string for None or "".
    """
    if not text:
        return ""
    decomposed = unicodedata.normalize("NFKD", text)
    no_accents = "".join(c for c in decomposed if not unicodedata.combining(c))
    return " ".join(no_accents.lower().split())


def make_source_key(organization_en: str, title_en: str) -> str:
    """Build the key that recognises the same program in a later version of the file.

    Args:
        organization_en: The organization column, in English.
        title_en: The program title, in English.

    Returns:
        str: Both texts normalized and joined by "|", for example
        "government of canada, national research council canada|nrc irap".
    """
    return f"{normalize(organization_en)}|{normalize(title_en)}"


SLUG_LIMIT = 80


def make_slug(title: str, limit: int = SLUG_LIMIT) -> str:
    """Build the URL-safe name of a program page.

    Args:
        title: The program title, in any case, with or without accents.
        limit: Maximum length of the slug. Default 80 (SLUG_LIMIT).

    Returns:
        str: Lowercase words joined by hyphens, cut at a word boundary when too
        long. For example, "NRC IRAP: Financial Assistance" becomes
        "nrc-irap-financial-assistance". Never empty: "program" when nothing
        is left.
    """
    slug = re.sub(r"[^a-z0-9]+", "-", normalize(title)).strip("-")
    if len(slug) > limit:
        cut = slug[: limit + 1]
        # Keep whole words: drop the last, partial word unless there is only one.
        slug = cut.rsplit("-", 1)[0] if "-" in cut else slug[:limit]
    return slug.strip("-") or "program"


CONTENT_FIELDS = [
    "title_en", "title_fr", "summary_en", "summary_fr",
    "description_en", "description_fr", "official_url_en", "official_url_fr",
]


def content_hash(record: dict) -> str:
    """Fingerprint the published content of a program.

    When the fingerprint changes, an Active program goes back to Needs review.

    Args:
        record: A dictionary with the keys in CONTENT_FIELDS (titles, descriptions
            and official URLs in both languages). A missing key counts as empty.

    Returns:
        str: The SHA-256 fingerprint, 64 hexadecimal characters.
    """
    joined = "\u241f".join(record.get(f) or "" for f in CONTENT_FIELDS)
    return hashlib.sha256(joined.encode("utf-8")).hexdigest()


# ---------------------------------------------------------------------------
# Providers
# ---------------------------------------------------------------------------


def parse_provider(organization_en: str, organization_fr: str | None) -> dict:
    """Split the organization column into a provider.

    "Government of Canada, National Research Council Canada" becomes the
    provider "National Research Council Canada", at the federal level. Government
    entities are classified automatically; any other entity keeps level
    "unknown" and no region until a curator classifies it.

    Args:
        organization_en: The organization column, in English.
        organization_fr: The organization column, in French, or None (the English
            text is used instead).

    Returns:
        dict: With the keys
            source_name (str): the English column as it appears in the file;
            name_en, name_fr (str): the provider's name without the government;
            level (str): "federal", "provincial", "territorial" or "unknown";
            region_code (str | None): for example "CA" or "ON"; None when unknown.
    """
    org_en = clean(organization_en) or ""
    org_fr = clean(organization_fr) or org_en
    head, _, rest = org_en.partition(",")
    government = GOVERNMENTS.get(normalize(head))
    if government:
        level, region = government
        name_en = rest.strip() or head.strip()
        _, _, rest_fr = org_fr.partition(",")
        name_fr = rest_fr.strip() or org_fr.split(",")[0].strip()
    else:
        level, region = "unknown", None
        name_en, name_fr = org_en, org_fr
    return {
        "source_name": org_en,
        "name_en": name_en,
        "name_fr": name_fr,
        "level": level,
        "region_code": region,
    }


def program_regions(provider: dict) -> list[str]:
    """List the regions where a provider's programs apply.

    Args:
        provider: A provider dictionary, as returned by parse_provider (uses the
            keys name_en and region_code).

    Returns:
        list[str]: Region codes, for example ["ON-SOUTH"] for FedDev Ontario
        (from PROGRAM_REGION_OVERRIDES) or ["CA"] for a federal provider.
        An empty list when the provider has no region yet.
    """
    override = PROGRAM_REGION_OVERRIDES.get(normalize(provider["name_en"]))
    if override:
        return list(override)
    return [provider["region_code"]] if provider["region_code"] else []


# ---------------------------------------------------------------------------
# Reading the source file
# ---------------------------------------------------------------------------

COLUMNS = {
    "title - english": "title_en",
    "title - french": "title_fr",
    "short description - english": "summary_en",
    "short description - french": "summary_fr",
    "long description - english": "description_en",
    "long description - french": "description_fr",
    "organization - english": "organization_en",
    "organization - french": "organization_fr",
    "organization url - english": "official_url_en",
    "organization url - french": "official_url_fr",
}


def read_rows(path: Path) -> list[dict]:
    """Read the government spreadsheet into one dictionary per row.

    Columns are found by their header, so a file with the columns in another
    order still reads correctly. The French repeat of the header is kept; the
    caller skips it with is_header_repeat.

    Args:
        path: The .xlsx file in data/raw.

    Returns:
        list[dict]: One dictionary per row, with the keys in COLUMNS.values()
        (title_en, title_fr, summary_en ... official_url_fr), each a str or None,
        plus row_number (int): the row in the spreadsheet, starting at 2.

    Raises:
        ValueError: When a required column is missing from the file.
    """
    from openpyxl import load_workbook  # imported here so the tests do not need it

    sheet = load_workbook(path, read_only=True).worksheets[0]
    rows = sheet.iter_rows(values_only=True)
    header = [normalize(clean(h)) for h in next(rows)]
    keys = [COLUMNS.get(h) for h in header]
    missing = set(COLUMNS.values()) - set(k for k in keys if k)
    if missing:
        raise ValueError(f"Columns missing from the source file: {sorted(missing)}")
    records = []
    for number, values in enumerate(rows, start=2):
        record = {k: clean(v) for k, v in zip(keys, values) if k}
        record["row_number"] = number
        records.append(record)
    return records


def is_header_repeat(record: dict) -> bool:
    """Tell whether a row is the French repeat of the header.

    The file repeats its header in French on its second line ("Titre - Anglais").

    Args:
        record: One row, as returned by read_rows.

    Returns:
        bool: True for the repeated header, False for a program.
    """
    return normalize(record.get("title_en")).startswith("titre - ")


# ---------------------------------------------------------------------------
# Curator reviews (data/curated/reviews.json)
# ---------------------------------------------------------------------------
#
# The import never stores a curator's decision in programs.json directly.
# Decisions live in their own file, keyed by the same source key the import
# uses, and are applied on every run. programs.json can therefore be deleted
# and rebuilt at any time from data/raw and data/curated without losing work.

STATUSES = ["listed", "needs_review", "active", "closed"]
PROVIDER_LEVELS = ["federal", "provincial", "territorial", "municipal", "non_profit", "private", "unknown"]
CRITERION_KINDS = ["province", "sector", "size", "revenue", "structure", "goal", "other"]
# "other" holds a published rule the model cannot evaluate yet (owner profile,
# application window, tax status, assessment...). It always answers "To confirm"
# and tells the user what to check on the official page.
REGION_CODES = {r["code"] for r in REGIONS}

PROGRAM_REVIEW_FIELDS = {
    "status", "support_type", "regions", "max_amount_cad", "last_checked_on",
    "criteria", "reviewed_content_hash", "note",
}
PROVIDER_REVIEW_FIELDS = {"name_en", "name_fr", "level", "region_code", "website_url", "note"}
CRITERION_FIELDS = {"kind", "rule", "explanation_en", "explanation_fr", "source_url"}

EMPTY_REVIEWS = {"providers": {}, "programs": {}}


class ReviewError(ValueError):
    """A curator review that cannot be applied.

    Raised by validate_reviews; its message lists every problem. The import stops
    and writes nothing.
    """


def validate_reviews(reviews: dict) -> None:
    """Check the reviews file before anything is written.

    Every problem is collected, so the curator sees them all at once.

    Args:
        reviews: The content of data/curated/reviews.json, a dictionary with the
            keys "providers" and "programs".

    Returns:
        None: The reviews are valid.

    Raises:
        ReviewError: When any review is invalid. The message lists every problem,
            for example an unknown field, region code, status or criterion kind.
    """
    problems = []
    for name, review in reviews.get("providers", {}).items():
        where = f'provider "{name}"'
        unknown = set(review) - PROVIDER_REVIEW_FIELDS
        if unknown:
            problems.append(f"{where}: unknown fields {sorted(unknown)}")
        if "level" in review and review["level"] not in PROVIDER_LEVELS:
            problems.append(f"{where}: level must be one of {PROVIDER_LEVELS}")
        if review.get("region_code") not in (None, *REGION_CODES):
            problems.append(f"{where}: unknown region code {review['region_code']!r}")
    for key, review in reviews.get("programs", {}).items():
        where = f'program "{key}"'
        unknown = set(review) - PROGRAM_REVIEW_FIELDS
        if unknown:
            problems.append(f"{where}: unknown fields {sorted(unknown)}")
        status = review.get("status")
        if status is not None and status not in STATUSES:
            problems.append(f"{where}: status must be one of {STATUSES}")
        if "support_type" in review and review["support_type"] not in SUPPORT_TYPES:
            problems.append(f"{where}: support_type must be one of {SUPPORT_TYPES}")
        bad_regions = [r for r in review.get("regions", []) if r not in REGION_CODES]
        if bad_regions:
            problems.append(f"{where}: unknown region codes {bad_regions}")
        for i, criterion in enumerate(review.get("criteria", []), start=1):
            unknown = set(criterion) - CRITERION_FIELDS
            if unknown:
                problems.append(f"{where}, criterion {i}: unknown fields {sorted(unknown)}")
            if criterion.get("kind") not in CRITERION_KINDS:
                problems.append(f"{where}, criterion {i}: kind must be one of {CRITERION_KINDS}")
            if not isinstance(criterion.get("rule"), dict) or not criterion["rule"]:
                problems.append(f"{where}, criterion {i}: rule must be a non-empty object")
            if not criterion.get("explanation_en") or not criterion.get("explanation_fr"):
                problems.append(f"{where}, criterion {i}: explanation_en and explanation_fr are required")
        if status == "active":
            if not review.get("criteria"):
                problems.append(f"{where}: an active program needs at least one criterion")
            if not review.get("last_checked_on"):
                problems.append(f"{where}: an active program needs last_checked_on (YYYY-MM-DD)")
    if problems:
        raise ReviewError("The reviews file has problems:\n  - " + "\n  - ".join(problems))


def resolve_status(review: dict | None, current_hash: str, in_file: bool) -> str:
    """Decide the status of a program from the curator's decision and the latest file.

    - Without a decision, a program is Listed, or Needs review if it left the file.
    - A decision made on text that has since changed is sent back to Needs review.
    - Closed stays Closed unless the program's text changes.

    Args:
        review: The curator's review of this program, or None.
        current_hash: The content_hash of the program's text in the latest file.
        in_file: True when the program is in the latest file.

    Returns:
        str: One of STATUSES: "listed", "needs_review", "active" or "closed".
    """
    status = (review or {}).get("status")
    if status is None:
        return "listed" if in_file else "needs_review"
    reviewed_hash = review.get("reviewed_content_hash")
    text_changed = reviewed_hash is not None and reviewed_hash != current_hash
    if status == "closed":
        return "needs_review" if (in_file and text_changed) else "closed"
    if not in_file or text_changed:
        return "needs_review"
    return status


def apply_provider_review(provider: dict, review: dict | None) -> dict:
    """Apply the curator's classification to a provider.

    Args:
        provider: A provider dictionary built by the import.
        review: The curator's review of this provider, or None.

    Returns:
        dict: A new dictionary with the curator's values over the automatic ones
        and classified_by set to "curator"; the provider unchanged when there is
        no review. The review's "note" is not copied. The input is not modified.
    """
    if not review:
        return provider
    fields = {k: v for k, v in review.items() if k != "note"}
    return {**provider, **fields, "classified_by": "curator"}


def apply_program_review(program: dict, review: dict | None) -> dict:
    """Apply the curator's values to a program.

    Args:
        program: A program dictionary built by the import.
        review: The curator's review of this program, or None.

    Returns:
        dict: A new dictionary with the curator's support type (and
        support_type_origin "curator"), regions, maximum amount, last check date
        and criteria, each criterion numbered by position from 1. The program
        unchanged when there is no review. The input is not modified.
    """
    if not review:
        return program
    out = dict(program)
    if "support_type" in review:
        out["support_type"], out["support_type_origin"] = review["support_type"], "curator"
    for field in ("regions", "max_amount_cad", "last_checked_on"):
        if field in review:
            out[field] = review[field]
    if "criteria" in review:
        out["criteria"] = [{"position": i, **c} for i, c in enumerate(review["criteria"], start=1)]
    return out


# ---------------------------------------------------------------------------
# Building the catalogue
# ---------------------------------------------------------------------------


@dataclass
class ImportReport:
    """What one import did, for the summary printed at the end.

    Attributes:
        rows_read (int): Rows read from the file, without the repeated header.
        rows_new (int): Programs that were not in the previous import.
        rows_changed (int): Programs whose published text changed.
        rows_unchanged (int): Programs whose text is the same.
        rows_missing (int): Programs of the previous import no longer in the file.
        duplicates (list[int]): Spreadsheet rows skipped as repeats.
        invalid (list[int]): Spreadsheet rows without a title or organization.
        reviews_applied (int): Curator reviews applied.
        reviews_unmatched (list[str]): Review keys that match nothing.
        reviews_stamped (list[str]): Reviews stamped with the current text's hash.
        sent_to_review (list[str]): Programs sent back to Needs review.
    """
    rows_read: int = 0
    rows_new: int = 0
    rows_changed: int = 0
    rows_unchanged: int = 0
    rows_missing: int = 0
    duplicates: list | None = None
    invalid: list | None = None
    reviews_applied: int = 0
    reviews_unmatched: list | None = None
    reviews_stamped: list | None = None
    sent_to_review: list | None = None


def build_catalogue(records: list[dict], previous: dict | None, file_info: dict,
                    reviews: dict | None = None) -> tuple[dict, ImportReport]:
    """Turn the source rows and the curator's reviews into the programs.json structure.

    `previous` is used only to keep ids and slugs stable and to count what
    changed; every other value is derived again from the rows and the reviews.

    Reviews that have no reviewed_content_hash yet are stamped with the current
    hash (the curator has just approved this text). This changes `reviews` in
    place; the stamped keys are listed in the report so the caller can save the
    reviews file.

    Args:
        records: The rows, as returned by read_rows.
        previous: The last programs.json, or None on the first import.
        file_info: Facts about the source file, as returned by file_info, plus
            reviews_sha256.
        reviews: The content of reviews.json, or None for no reviews.

    Returns:
        tuple[dict, ImportReport]: The catalogue, a dictionary with the keys
        import_run, regions, providers and programs, and the report of what was
        read, added, changed, skipped and reviewed.

    Raises:
        ReviewError: When the reviews are invalid (see validate_reviews).
    """
    reviews = reviews or EMPTY_REVIEWS
    validate_reviews(reviews)
    provider_reviews = reviews.get("providers", {})
    program_reviews = reviews.get("programs", {})

    report = ImportReport(duplicates=[], invalid=[], reviews_unmatched=[], reviews_stamped=[], sent_to_review=[])
    prev_programs = {p["source"]["source_key"]: p for p in (previous or {}).get("programs", [])}
    prev_providers = {p["source_name"]: p for p in (previous or {}).get("providers", [])}
    next_program_id = max((p["id"] for p in prev_programs.values()), default=0) + 1
    next_provider_id = max((p["id"] for p in prev_providers.values()), default=0) + 1

    providers: dict[str, dict] = {}
    programs: list[dict] = []
    seen_keys: set[str] = set()
    slugs: set[str] = set()

    def provider_for(source_name: str, organization_fr: str | None) -> dict:
        """Return the provider of a row, creating it the first time it appears.

        Args:
            source_name: The organization column, in English.
            organization_fr: The organization column, in French, or None.

        Returns:
            dict: The provider, with its id kept from the previous import when it
            existed and the curator's review applied.
        """
        nonlocal next_provider_id
        if source_name not in providers:
            old = prev_providers.get(source_name)
            if old:
                provider_id = old["id"]
            else:
                provider_id, next_provider_id = next_provider_id, next_provider_id + 1
            base = {"id": provider_id, **parse_provider(source_name, organization_fr),
                    "website_url": None, "classified_by": "auto"}
            providers[source_name] = apply_provider_review(base, provider_reviews.get(source_name))
        return providers[source_name]

    def finish(program: dict, key: str, in_file: bool) -> dict:
        """Apply the curator's review to a program and decide its status.

        Args:
            program: The program dictionary built from the row.
            key: The program's source key.
            in_file: True when the program is in the latest file.

        Returns:
            dict: The program with the review applied and its final status.
        """
        review = program_reviews.get(key)
        if review:
            report.reviews_applied += 1
            if review.get("status") and "reviewed_content_hash" not in review:
                review["reviewed_content_hash"] = program["source"]["content_hash"]
                report.reviews_stamped.append(key)
        program = apply_program_review(program, review)
        program["status"] = resolve_status(review, program["source"]["content_hash"], in_file)
        if review and review.get("status") not in (None, program["status"]):
            report.sent_to_review.append(key)
        return program

    for record in records:
        if is_header_repeat(record):
            continue
        report.rows_read += 1
        if not record.get("title_en") or not record.get("organization_en"):
            report.invalid.append(record["row_number"])
            continue
        key = make_source_key(record["organization_en"], record["title_en"])
        if key in seen_keys:
            report.duplicates.append(record["row_number"])
            continue
        seen_keys.add(key)

        provider = provider_for(record["organization_en"], record.get("organization_fr"))
        fields = {f: record.get(f) for f in CONTENT_FIELDS}
        digest = content_hash(fields)
        old = prev_programs.get(key)

        if old is None:
            program_id, next_program_id = next_program_id, next_program_id + 1
            report.rows_new += 1
        else:
            program_id = old["id"]
            if old["source"]["content_hash"] != digest:
                report.rows_changed += 1
            else:
                report.rows_unchanged += 1

        slug = old["slug"] if old else make_slug(fields["title_en"])
        base, n = slug, 2
        while slug in slugs:
            slug = f"{base}-{n}"
            n += 1
        slugs.add(slug)

        program = {
            "id": program_id,
            "slug": slug,
            "provider_id": provider["id"],
            **fields,
            "support_type": detect_support_type(
                fields["summary_en"], " ".join(filter(None, [fields["title_en"], fields["description_en"]]))),
            "support_type_origin": "auto",
            "status": "listed",
            "regions": program_regions(provider),
            "max_amount_cad": None,
            "last_checked_on": None,
            "criteria": [],
            "source": {"source_key": key, "content_hash": digest, "row_number": record["row_number"],
                       "in_latest_file": True},
        }
        programs.append(finish(program, key, in_file=True))

    # Programs that left the source file are kept, so their ids and pages stay
    # valid, and go to Needs review unless the curator has closed them.
    for key, old in prev_programs.items():
        if key in seen_keys:
            continue
        report.rows_missing += 1
        prov = next((p for p in prev_providers.values() if p["id"] == old["provider_id"]), None)
        if prov and prov["source_name"] not in providers:
            provider_for(prov["source_name"], prov.get("name_fr"))
        program = {**old, "source": {**old["source"], "in_latest_file": False}}
        slugs.add(program["slug"])
        programs.append(finish(program, key, in_file=False))

    known = seen_keys | set(prev_programs)
    report.reviews_unmatched = sorted(k for k in program_reviews if k not in known)
    report.reviews_unmatched += sorted(f"provider: {n}" for n in provider_reviews if n not in providers)

    programs.sort(key=lambda p: p["id"])
    catalogue = {
        "import_run": {
            "source_name": SOURCE_NAME,
            "source_url": SOURCE_URL,
            "licence": LICENCE,
            **file_info,
            "imported_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "rows_read": report.rows_read,
            "rows_new": report.rows_new,
            "rows_changed": report.rows_changed,
            "rows_unchanged": report.rows_unchanged,
            "rows_missing": report.rows_missing,
            "duplicate_rows": report.duplicates,
            "invalid_rows": report.invalid,
            "reviews_applied": report.reviews_applied,
        },
        "regions": REGIONS,
        "providers": sorted(providers.values(), key=lambda p: p["id"]),
        "programs": programs,
    }
    return catalogue, report


# ---------------------------------------------------------------------------
# Command line
# ---------------------------------------------------------------------------


def sha256_of(path: Path) -> str | None:
    """Fingerprint a file.

    Args:
        path: Any file.

    Returns:
        str | None: The SHA-256 of the file's bytes, 64 hexadecimal characters,
        or None when the file does not exist.
    """
    return hashlib.sha256(path.read_bytes()).hexdigest() if path.exists() else None


def file_info(path: Path) -> dict:
    """Describe the source file for the import record.

    Args:
        path: The .xlsx file in data/raw.

    Returns:
        dict: With the keys file_name (str), file_sha256 (str | None) and
        published_on (str | None): "YYYY-MM", read from a name such as
        "..._2025_07.xlsx", or None when the name has no date.
    """
    match = re.search(r"(\d{4})_(\d{2})", path.name)
    published = f"{match.group(1)}-{match.group(2)}" if match else None
    return {"file_name": path.name, "file_sha256": sha256_of(path), "published_on": published}


def latest_source_file(raw_dir: Path) -> Path:
    """Find the newest source file in data/raw.

    Args:
        raw_dir: The data/raw folder.

    Returns:
        Path: The last .xlsx file in alphabetical order, which is the newest
        because the names end in the year and month. Excel's temporary files
        ("~$...") are ignored.

    Raises:
        FileNotFoundError: When the folder has no .xlsx file.
    """
    files = sorted(raw_dir.glob("*.xlsx"))
    files = [f for f in files if not f.name.startswith("~$")]
    if not files:
        raise FileNotFoundError(f"No .xlsx file found in {raw_dir}")
    return files[-1]


def load_reviews(path: Path) -> dict:
    """Read the curator's reviews.

    Args:
        path: data/curated/reviews.json.

    Returns:
        dict: The reviews, always with the keys "providers" and "programs"
        (empty when the file does not exist).
    """
    if not path.exists():
        return {"providers": {}, "programs": {}}
    data = json.loads(path.read_text(encoding="utf-8"))
    data.setdefault("providers", {})
    data.setdefault("programs", {})
    return data


def write_json(path: Path, data: dict) -> None:
    """Save a dictionary as JSON, creating the folder if needed.

    Args:
        path: The file to write.
        data: The content.

    Returns:
        None. The file is written in UTF-8, indented by two spaces, with accents
        kept as they are.
    """
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def run(repo_root: Path) -> ImportReport:
    """Run the whole import, from data/raw and data/curated to data/processed.

    Nothing is done when neither the source file nor the reviews changed since
    the last import. A summary is printed at the end.

    Args:
        repo_root: The repository folder.

    Returns:
        ImportReport: What the import read, added, changed and reviewed (empty
        when there was nothing to do).

    Raises:
        SystemExit: With code 1 when the reviews file is invalid; nothing is
            written in that case.
        FileNotFoundError: When data/raw has no .xlsx file.
    """
    source = latest_source_file(repo_root / "data" / "raw")
    reviews_path = repo_root / "data" / "curated" / "reviews.json"
    output = repo_root / "data" / "processed" / "programs.json"
    previous = json.loads(output.read_text(encoding="utf-8")) if output.exists() else None
    info = {**file_info(source), "reviews_sha256": sha256_of(reviews_path)}

    if previous and all(previous["import_run"].get(k) == info[k] for k in ("file_sha256", "reviews_sha256")):
        print(f"{source.name} and the reviews file were already imported. Nothing to do.")
        return ImportReport(duplicates=[], invalid=[])

    reviews = load_reviews(reviews_path)
    try:
        catalogue, report = build_catalogue(read_rows(source), previous, info, reviews)
    except ReviewError as error:
        print(error)
        print("Nothing was written. Correct data/curated/reviews.json and run the import again.")
        raise SystemExit(1)

    if report.reviews_stamped:
        write_json(reviews_path, reviews)
        catalogue["import_run"]["reviews_sha256"] = sha256_of(reviews_path)
    write_json(output, catalogue)

    by_level: dict[str, int] = {}
    for p in catalogue["providers"]:
        by_level[p["level"]] = by_level.get(p["level"], 0) + 1
    by_type: dict[str, int] = {}
    by_status: dict[str, int] = {}
    for p in catalogue["programs"]:
        by_type[p["support_type"]] = by_type.get(p["support_type"], 0) + 1
        by_status[p["status"]] = by_status.get(p["status"], 0) + 1

    print(f"Source: {source.name}")
    print(f"Rows read: {report.rows_read} | new: {report.rows_new} | changed: {report.rows_changed} | "
          f"unchanged: {report.rows_unchanged} | missing from file: {report.rows_missing}")
    print(f"Duplicate rows skipped: {report.duplicates or 'none'} | invalid rows: {report.invalid or 'none'}")
    print(f"Programs written: {len(catalogue['programs'])} | providers: {len(catalogue['providers'])}")
    print("Providers by level: " + ", ".join(f"{k} {v}" for k, v in sorted(by_level.items())))
    print("Programs by support type: " + ", ".join(f"{k} {v}" for k, v in sorted(by_type.items())))
    print("Programs by status: " + ", ".join(f"{k} {v}" for k, v in sorted(by_status.items())))
    print(f"Curator reviews applied: {report.reviews_applied}")
    if report.reviews_stamped:
        print(f"Reviews confirmed against the current text: {len(report.reviews_stamped)} (saved in reviews.json)")
    if report.sent_to_review:
        print("Sent back to Needs review because the source changed:")
        for key in report.sent_to_review:
            print(f"  - {key}")
    if report.reviews_unmatched:
        print("Reviews that match nothing in the catalogue (check the key):")
        for key in report.reviews_unmatched:
            print(f"  - {key}")
    print(f"Written to {output}")
    return report
