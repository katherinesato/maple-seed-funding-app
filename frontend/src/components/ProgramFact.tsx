/** What ProgramFact receives from ProgramDetails. */
type ProgramFactProps = {
  label: string
  value: string
}

/**
 * One key fact of a program page, as in the prototype: a small grey label
 * over a large value, for example "Maximum amount" over "Up to $1M".
 *
 * Args:
 *   props (ProgramFactProps): The label and the value.
 *
 * Returns:
 *   JSX.Element: For example "Type of support" over "Grants and funding".
 */
export default function ProgramFact({ label, value }: ProgramFactProps) {
  return (
    <div style={{ flex: '1 1 140px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
      <span style={{ fontSize: '12px', color: '#4A4F5C' }}>{label}</span>
      <span style={{ fontSize: '20px', fontWeight: 700, color: '#13233D' }}>{value}</span>
    </div>
  )
}
