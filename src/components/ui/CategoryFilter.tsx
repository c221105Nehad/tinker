import type { Category } from '../../data/types'
import { CATEGORY_LABELS } from '../../data/categories'

type Props = {
  categories: Category[]
  value: Category | null
  onChange: (category: Category | null) => void
}

export function CategoryFilter({ categories, value, onChange }: Props) {
  const options: { id: Category | null; label: string }[] = [
    { id: null, label: 'All' },
    ...categories.map((c) => ({ id: c, label: CATEGORY_LABELS[c] })),
  ]

  return (
    <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
      {options.map((option) => (
        <button
          key={option.id ?? 'all'}
          type="button"
          aria-pressed={value === option.id}
          onClick={() => onChange(option.id)}
          className={`min-h-[44px] rounded-full px-4 py-2 text-sm transition ${
            value === option.id
              ? 'bg-ink text-paper'
              : 'bg-white text-ink/80 shadow-sm hover:bg-ink/5'
          }`}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}