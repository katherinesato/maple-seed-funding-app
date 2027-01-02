/**
 * Which kind of entity offers a program.
 *
 * It mirrors the Python StrEnum ProviderLevel of domain/vocabulary.py; the
 * import leaves "unknown" until a curator classifies the entity.
 */
export type ProviderLevel =
  | 'federal'
  | 'provincial'
  | 'territorial'
  | 'municipal'
  | 'non_profit'
  | 'private'
  | 'unknown'
