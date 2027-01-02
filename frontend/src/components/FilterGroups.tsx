import type { SupportType } from '../api/SupportType.ts'
import type { OfferedBy, SearchLabels } from '../labels/SearchLabels.ts'
import type { SearchFilters } from '../SearchFilters.ts'

/** What FilterGroups receives from Search or ProgramDetails. */
type FilterGroupsProps = {
  filters: SearchFilters
  labels: SearchLabels
  onChange: (filters: SearchFilters) => void
}

/** The three lists of the panel that hold checkboxes. */
type ListKey = 'offeredBy' | 'supportTypes' | 'regions'

/**
 * The three filter groups of the prototype's panel that the data can answer:
 * "Offered by", "Type of support" and "Province or territory", each a
 * <details> that opens and closes, with one checkbox per option.
 *
 * A presentational component: every tick goes up through onChange.
 *
 * Args:
 *   props (FilterGroupsProps): The filters ticked, the words and the callback.
 *
 * Returns:
 *   JSX.Element: For example "Offered by" open, with "Federal government"
 *   ticked.
 */
export default function FilterGroups({ filters, labels, onChange }: FilterGroupsProps) {
  /**
   * Tick or untick one option.
   *
   * Args:
   *   key (ListKey): Which list the option belongs to.
   *   value (string): The option, for example "AB".
   */
  function toggle(key: ListKey, value: string) {
    const list = filters[key] as string[]
    const next = list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
    onChange({ ...filters, [key]: next })
  }

  const groups: { key: ListKey; title: string; open: boolean; maxHeight: string; options: [string, string][] }[] = [
    { key: 'offeredBy', title: labels.offeredBy, open: true, maxHeight: 'none', options: Object.entries(labels.offeredByOptions) as [OfferedBy, string][] },
    { key: 'supportTypes', title: labels.typeOfSupport, open: true, maxHeight: 'none', options: Object.entries(labels.supportTypes) as [SupportType, string][] },
    { key: 'regions', title: labels.province, open: filters.regions.length > 0, maxHeight: '210px', options: Object.entries(labels.regions) },
  ]

  return (
    <>
      {groups.map((group) => (
        <details key={group.key} open={group.open} style={{ borderBottom: '1px solid #ECECE8' }}>
          <summary style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 16px', fontSize: '13px', fontWeight: 600, color: '#13233D', cursor: 'pointer' }}>
            {group.title}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8A8A84" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 9l6 6 6-6" />
            </svg>
          </summary>
          <div style={{ padding: '0 16px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', overflowY: 'auto', maxHeight: group.maxHeight }}>
              {group.options.map(([value, label]) => (
                <label key={value} style={{ display: 'flex', alignItems: 'flex-start', gap: '10px', fontSize: '13px', lineHeight: 1.35, color: '#33384A', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={(filters[group.key] as string[]).includes(value)}
                    onChange={() => toggle(group.key, value)}
                    style={{ width: '16px', height: '16px', margin: '1px 0 0', flex: '0 0 auto', accentColor: '#13233D' }}
                  />
                  {label}
                </label>
              ))}
            </div>
          </div>
        </details>
      ))}
    </>
  )
}
