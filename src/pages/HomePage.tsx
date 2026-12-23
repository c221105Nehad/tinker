import { ContinuePanel } from "../components/ui/ContinuePanel";
import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { Category, Guide } from "../data/types";
import { loadGuides, peekGuides } from "../lib/guideStore";
import { filterGuides } from "../lib/search";
import { useAsync } from "../lib/useAsync";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { Button } from "../components/ui/Button";
import { CategoryFilter } from "../components/ui/CategoryFilter";
import { GuideCard } from "../components/ui/GuideCard";
import { CardsSkeleton, ErrorPanel } from "../components/ui/LoadingStates";

// Search, filters, and the grid. It only exists once the guides have arrived.
function GuideBrowser({ guides }: { guides: Guide[] }) {
  // Only offer categories that actually have guides
  const categories = useMemo(
    () => [...new Set(guides.map((g) => g.category))],
    [guides],
  );

  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const rawCategory = params.get("category");
  const category: Category | null =
    categories.find((c) => c === rawCategory) ?? null;

  const results = useMemo(
    () => filterGuides(guides, query, category),
    [guides, query, category],
  );

  // The URL is the source of truth, so a filtered view can be bookmarked or shared
  const update = (next: { q?: string; category?: Category | null }) => {
    const p = new URLSearchParams(params);
    const q = next.q ?? query;
    const c = next.category === undefined ? category : next.category;
    if (q) p.set("q", q);
    else p.delete("q");
    if (c) p.set("category", c);
    else p.delete("category");
    setParams(p, { replace: true });
  };

  return (
    <>
      <ContinuePanel guides={guides} />
      <div className="mt-8 space-y-4">
        <div>
          <label htmlFor="guide-search" className="sr-only">
            Search guides
          </label>
          <input
            id="guide-search"
            type="search"
            value={query}
            onChange={(e) => update({ q: e.target.value })}
            placeholder="Search guides, tools, or parts…"
            autoComplete="off"
            className="w-full rounded-xl border border-ink/15 bg-white px-4 py-3 text-base"
          />
        </div>

        <CategoryFilter
          categories={categories}
          value={category}
          onChange={(c) => update({ category: c })}
        />

        <p role="status" className="text-sm text-ink/60">
          {results.length} {results.length === 1 ? "guide" : "guides"}
        </p>
      </div>

      {results.length > 0 ? (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((guide) => (
            <li key={guide.id}>
              <GuideCard guide={guide} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 rounded-2xl bg-white p-8 text-center shadow-sm">
          <p className="font-medium">No guides match your search.</p>
          <p className="mt-1 text-sm text-ink/60">
            Try a different word, or clear the filters.
          </p>
          <Button
            className="mt-4"
            onClick={() => setParams({}, { replace: true })}
          >
            Clear filters
          </Button>
        </div>
      )}
    </>
  );
}

export function HomePage() {
  useDocumentTitle("Tinker — Repair guides, in 3D");
  const [state, retry] = useAsync(loadGuides, peekGuides());

  return (
    <main
      id="main"
      tabIndex={-1}
      className="mx-auto max-w-6xl px-4 py-10 focus:outline-none"
    >
      <header className="max-w-2xl">
        <h1 className="text-3xl font-semibold sm:text-4xl">
          Fix it. Build it. See how.
        </h1>
        <p className="mt-3 text-ink/70">
          Step-by-step repair and assembly guides with an interactive 3D model
          you can rotate, explode, and inspect.
        </p>
      </header>

      {state.status === "loading" && <CardsSkeleton />}
      {state.status === "error" && (
        <div className="mt-8">
          <ErrorPanel
            title="We couldn’t load the guides"
            message={state.error.message}
            onRetry={retry}
          />
        </div>
      )}
      {state.status === "success" && <GuideBrowser guides={state.data} />}
    </main>
  );
}
