import { useEffect, useRef } from "react";
import { useUserData } from "./useUserData";

const SAVE_AFTER_MS = 800;

// Remembers which step the visitor is on. `step` counts from 1, or is null while it is not known yet.
// - Waits until they stop clicking, so rapid clicking is one save, not ten
// - Saves straight away if they leave the page with a change still waiting
// - Does nothing when the step matches what is already saved, and viewing step 1 of a guide
//   they have never started is not progress
export function useSaveProgress(guideId: string, step: number | null): void {
  const { status, progressFor, saveStep } = useUserData();
  const baseline = progressFor(guideId)?.step ?? 1;
  const pending = useRef<number | null>(null);

  useEffect(() => {
    if (status !== "ready" || step === null || step === baseline) {
      pending.current = null;
      return;
    }
    pending.current = step;
    const timer = setTimeout(() => {
      pending.current = null;
      saveStep(guideId, step);
    }, SAVE_AFTER_MS);
    return () => clearTimeout(timer);
  }, [status, step, baseline, guideId, saveStep]);

  // On the way out, do not lose a change that is still waiting
  useEffect(
    () => () => {
      if (pending.current !== null) saveStep(guideId, pending.current);
    },
    [guideId, saveStep],
  );
}
