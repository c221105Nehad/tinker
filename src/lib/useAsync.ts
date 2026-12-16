import { useEffect, useState } from "react";

export type AsyncState<T> =
  | { status: "loading" }
  | { status: "error"; error: Error }
  | { status: "success"; data: T };

type Settled<T> = {
  load: unknown;
  attempt: number;
  state: Exclude<AsyncState<T>, { status: "loading" }>;
};

// Runs `load` and reports loading, error, or success. `load` must keep the same identity between
// renders (a module-level function, or wrapped in useCallback), because a new identity means a new request.
// `initial` is something already known (for example from a cache): it is shown as a success straight
// away, instead of a loading state, until the request settles.
export function useAsync<T>(
  load: (signal: AbortSignal) => Promise<T>,
  initial?: T,
): [AsyncState<T>, () => void] {
  const [attempt, setAttempt] = useState(0);
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    load(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted)
          setSettled({ load, attempt, state: { status: "success", data } });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;
        const err =
          error instanceof Error ? error : new Error("Something went wrong");
        setSettled({ load, attempt, state: { status: "error", error: err } });
      },
    );
    return () => controller.abort(); // leaving the page, or starting a newer request, cancels this one
  }, [load, attempt]);

  // An answer only counts if it belongs to the current request. Anything older reads as "loading",
  // unless something is already known for this request.
  const current =
    settled && settled.load === load && settled.attempt === attempt
      ? settled.state
      : null;
  const fallback: AsyncState<T> =
    initial !== undefined
      ? { status: "success", data: initial }
      : { status: "loading" };
  return [current ?? fallback, () => setAttempt((n) => n + 1)];
}
