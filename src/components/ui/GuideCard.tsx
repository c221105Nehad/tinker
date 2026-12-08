import { Link } from "react-router-dom";
import type { Guide } from "../../data/types";
import { CATEGORY_LABELS } from "../../data/categories";
import { DifficultyBadge } from "./DifficultyBadge";
import { preloadViewer } from "../../lib/lazyViewer";

export function GuideCard({ guide }: { guide: Guide }) {
  const titleId = `${guide.id}-title`;
  const summaryId = `${guide.id}-summary`;

  return (
    <Link
      to={`/guides/${guide.id}`}
      aria-labelledby={titleId}
      aria-describedby={summaryId}
      onPointerEnter={preloadViewer}
      onFocus={preloadViewer}
      className="group flex h-full flex-col rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-ink/60">
          {CATEGORY_LABELS[guide.category]}
        </span>
        <DifficultyBadge level={guide.difficulty} />
      </div>
      <h2
        id={titleId}
        className="mt-3 text-lg font-semibold group-hover:underline"
      >
        {guide.title}
      </h2>
      <p id={summaryId} className="mt-1 flex-1 text-sm text-ink/70">
        {guide.summary}
      </p>
      <p className="mt-4 text-xs text-ink/60">
        {guide.steps.length} steps · {guide.timeEstimate}
      </p>
    </Link>
  );
}
