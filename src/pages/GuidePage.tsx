import { useCallback } from "react";
import { useParams } from "react-router-dom";
import { fetchGuide } from "../lib/api";
import { useAsync } from "../lib/useAsync";
import { useDocumentTitle } from "../lib/useDocumentTitle";
import { GuideViewer } from "../components/sections/GuideViewer";
import { ErrorPanel, GuideSkeleton } from "../components/ui/LoadingStates";
import { NotFoundPage } from "./NotFoundPage";

export function GuidePage() {
  const { id = "" } = useParams<{ id: string }>();

  // A new id means a new function means a new request. useCallback keeps it steady otherwise.
  const load = useCallback(
    (signal: AbortSignal) => fetchGuide(id, signal),
    [id],
  );
  const [state, retry] = useAsync(load);

  const title =
    state.status === "loading"
      ? "Loading guide — Tinker"
      : state.status === "error"
        ? "Something went wrong — Tinker"
        : state.data
          ? `${state.data.title} — Tinker`
          : "Page not found — Tinker";
  useDocumentTitle(title);

  if (state.status === "loading") return <GuideSkeleton />;

  if (state.status === "error") {
    return (
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto max-w-xl px-4 py-24 focus:outline-none"
      >
        <ErrorPanel
          title="We couldn’t load this guide"
          message={state.error.message}
          onRetry={retry}
        />
      </main>
    );
  }

  if (state.data === null) return <NotFoundPage />;
  return <GuideViewer guide={state.data} />;
}
