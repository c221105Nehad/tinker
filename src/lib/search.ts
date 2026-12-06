import type { Category, Guide } from '../data/types'

// Everything a visitor might reasonably type to find this guide
function searchText(guide: Guide): string {
  return [
    guide.title,
    guide.summary,
    guide.category,
    guide.difficulty,
    ...guide.tools,
    ...guide.parts.map((p) => p.replace(/_/g, ' ')),
    ...guide.steps.map((s) => s.title),
  ]
    .join(' ')
    .toLowerCase()
}

export function filterGuides(guides: Guide[], query: string, category: Category | null): Guide[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean)

  return guides.filter((guide) => {
    if (category && guide.category !== category) return false
    const text = searchText(guide)
    return terms.every((term) => text.includes(term))
  })
}