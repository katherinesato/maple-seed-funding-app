/**
 * Where a program is in the curator's review.
 *
 * It mirrors the Python StrEnum ProgramStatus of domain/vocabulary.py:
 * "active" programs have checked rules; the others show "Criteria not yet
 * reviewed".
 */
export type ProgramStatus = 'listed' | 'needs_review' | 'active'
