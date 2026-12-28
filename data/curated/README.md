# Curator reviews

`reviews.json` holds every decision the curator makes about the catalogue. The import (`importar.bat`, or `python -m data_import` from `backend`) reads it on every run and applies it on top of the government data, so a new version of the source file never erases a review.

Nothing in this file is copied from the source: it contains only what a person has checked.

## Structure

The values below illustrate the format; they are not a reviewed decision.

```json
{
  "providers": {
    "Futurpreneur Canada": {
      "level": "non_profit",
      "region_code": "CA",
      "name_en": "Futurpreneur Canada",
      "name_fr": "Futurpreneur Canada",
      "website_url": "https://www.futurpreneur.ca"
    }
  },
  "programs": {
    "government of canada, national research council canada|nrc irap financial assistance": {
      "status": "active",
      "support_type": "grants_and_funding",
      "regions": ["CA"],
      "max_amount_cad": null,
      "last_checked_on": "2026-12-28",
      "criteria": [
        {
          "kind": "size",
          "rule": {"max_employees": 499},
          "explanation_en": "Your business must have fewer than 500 employees.",
          "explanation_fr": "Votre entreprise doit compter moins de 500 employés.",
          "source_url": "https://nrc.canada.ca/en/support-technology-innovation/financial-support-technology-innovation-through-nrc-irap"
        }
      ],
      "note": "Free text for the curator; not shown on the site."
    }
  }
}
```

- **Providers** are identified by the organization name exactly as it appears in the source file (`source_name` in `programs.json`).
- **Programs** are identified by their source key (`source.source_key` in `programs.json`): the provider and the English title, normalized. Copy it from `programs.json` rather than typing it.
- Every field is optional. A field that is present replaces the automatic value; a field that is absent keeps it.

## Allowed values

| Field | Values |
|---|---|
| `status` | `listed`, `needs_review`, `active`, `closed` |
| `support_type` | `grants_and_funding`, `loans_and_capital`, `tax_credits`, `wage_subsidies_and_internships`, `expert_advice`, `partnerships_and_collaboration`, `researchers_and_facilities`, `tariff_related_support`, `other_support` |
| `level` (provider) | `federal`, `provincial`, `territorial`, `municipal`, `non_profit`, `private`, `unknown` |
| `regions`, `region_code` | `CA`, a province or territory code (`ON`, `QC` ...), `ON-NORTH`, `ON-SOUTH` |
| criterion `kind` | `province`, `sector`, `size`, `revenue`, `structure`, `goal` |

An **active** program needs at least one criterion and a `last_checked_on` date. Each criterion needs a `rule` and an explanation in English and in French.

## What the import does with a review

1. It checks the whole file first. If anything is wrong, it lists every problem and writes nothing.
2. The first time a program gets a status, the import records the text the curator approved (`reviewed_content_hash`) and saves it back in this file.
3. If the government later changes that program's text, the program goes back to **Needs review**, and the import lists it.
4. To confirm a review after such a change, check the program again and delete its `reviewed_content_hash` line; the next import records the new text.
5. A key that matches no program is listed at the end of the import, so a typing mistake does not go unnoticed.
