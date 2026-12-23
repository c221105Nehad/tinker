import { Suspense, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useViewer } from "../../stores/viewerStore";
import type { Guide } from "../../data/types";
import { DifficultyBadge } from "../ui/DifficultyBadge";
import { StepList } from "../ui/StepList";
import { StepControls } from "../ui/StepControls";
import { ToolList } from "../ui/ToolList";
import { PartsList } from "../ui/PartsList";
import { ErrorBoundary } from "../ui/ErrorBoundary";
import { SaveBar } from "../ui/SaveBar";
import { ViewerSkeleton } from "../ui/ViewerSkeleton";
import { ViewToggle } from "../ui/ViewToggle";
import { LazyModelViewer } from "../../lib/lazyViewer";
import { useSaveProgress } from "../../userdata/useSaveProgress";

type Props = {
  guide: Guide;
  // The step to open on, counting from 0. Used once, when the guide first appears.
  startStep?: number;
};

export function GuideViewer({ guide: requested, startStep = 0 }: Props) {
  const guide = useViewer((s) => s.guide);
  const currentStep = useViewer((s) => s.currentStep);
  const setGuide = useViewer((s) => s.setGuide);
  const goToStep = useViewer((s) => s.goToStep);
  const nextStep = useViewer((s) => s.nextStep);
  const prevStep = useViewer((s) => s.prevStep);
  const view3d = useViewer((s) => s.view3d);

  // Captured once: later changes (such as our own saving) must not move the visitor
  const [openedAt] = useState(() =>
    Math.max(0, Math.min(startStep, requested.steps.length - 1)),
  );

  useEffect(() => {
    setGuide(requested, openedAt);
  }, [requested, openedAt, setGuide]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const target = e.target as HTMLElement;
      if (target.closest('input, textarea, select, [contenteditable="true"]'))
        return;
      if (e.key === "ArrowRight") nextStep();
      if (e.key === "ArrowLeft") prevStep();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [nextStep, prevStep]);

  // Until the store holds THIS guide, currentStep still belongs to the previous one
  const ready = guide !== null && guide.id === requested.id;
  useSaveProgress(requested.id, ready ? currentStep + 1 : null);

  // Wait until the store holds the guide the URL asked for, so nothing flashes stale content
  if (!guide || guide.id !== requested.id) {
    return <main id="main" tabIndex={-1} className="focus:outline-none" />;
  }
  const step = guide.steps[currentStep];
  const viewerAlt = `Step ${currentStep + 1}: ${step.title}`;
  const resumedAt =
    openedAt > 0 && currentStep === openedAt ? openedAt + 1 : null;

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[240px_1fr_280px]">
      <div className="lg:sticky lg:top-6 lg:self-start">
        <p
          aria-hidden="true"
          className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/60"
        >
          Steps
        </p>
        <StepList />
      </div>

      <main id="main" tabIndex={-1} className="space-y-6 focus:outline-none">
        <p role="status" className="sr-only">
          Step {currentStep + 1} of {guide.steps.length}: {step.title}
        </p>

        <header className="space-y-2">
          <Link
            to="/"
            className="inline-block text-sm text-ink/60 hover:text-ink"
          >
            ← All guides
          </Link>
          <div className="flex items-center gap-3">
            <DifficultyBadge level={guide.difficulty} />
            <span className="text-sm text-ink/60">{guide.timeEstimate}</span>
          </div>
          <h1 className="text-2xl font-semibold sm:text-3xl">{guide.title}</h1>
          <SaveBar
            guideId={guide.id}
            resumedAt={resumedAt}
            onStartOver={() => goToStep(0)}
          />
        </header>

        <div className="relative">
          {view3d ? (
            <ErrorBoundary
              fallback={
                <ViewerSkeleton
                  src={step.fallbackImage}
                  alt={viewerAlt}
                  note="The 3D viewer couldn’t load. Showing a still image."
                />
              }
            >
              <Suspense
                fallback={
                  <ViewerSkeleton src={step.fallbackImage} alt={viewerAlt} />
                }
              >
                <LazyModelViewer
                  modelPath={guide.modelPath}
                  fallbackImage={step.fallbackImage}
                  alt={viewerAlt}
                />
              </Suspense>
            </ErrorBoundary>
          ) : (
            <ViewerSkeleton
              src={step.fallbackImage}
              alt={viewerAlt}
              note={null}
            />
          )}
          <ViewToggle />
          <span className="pointer-events-none absolute left-3 top-3 rounded-full bg-ink/80 px-3 py-1 text-xs text-paper">
            Step {currentStep + 1} of {guide.steps.length}
          </span>
        </div>

        <section className="space-y-3 rounded-2xl bg-white p-6 shadow-sm">
          <h2 className="text-xl font-semibold">
            {String(currentStep + 1).padStart(2, "0")} — {step.title}
          </h2>
          <p className="text-ink/70">{step.description}</p>
          <StepControls />
        </section>
      </main>

      <aside
        aria-label="Tools and parts"
        className="space-y-6 lg:sticky lg:top-6 lg:self-start"
      >
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/60">
            Tools for this step
          </h2>
          <ToolList tools={step.tools} />
        </section>
        <section className="rounded-2xl bg-white p-5 shadow-sm">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink/60">
            Parts involved
          </h2>
          <PartsList parts={step.highlight} />
        </section>
      </aside>
    </div>
  );
}
