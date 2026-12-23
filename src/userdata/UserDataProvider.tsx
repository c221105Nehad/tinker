import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { useAuth } from "../auth/useAuth";
import type { ProgressEntry } from "../data/userTypes";
import {
  fetchFavorites,
  fetchProgress,
  saveProgress,
  setFavorite,
} from "../lib/userApi";
import { UserDataContext } from "./context";
import type { UserDataApi, UserDataStatus } from "./context";

// Data is stored together with the id of the visitor it belongs to. Anything that does not match
// the current visitor is treated as not loaded, so one person's data can never show up for the next.
type Loaded = {
  userId: string;
  status: "ready" | "error";
  progress: Record<string, ProgressEntry>;
  favorites: string[];
};

export function UserDataProvider({ children }: { children: ReactNode }) {
  const { state, getToken } = useAuth();
  const userId = state.status === "signedIn" ? state.user.id : null;
  const [attempt, setAttempt] = useState(0);
  const [data, setData] = useState<Loaded | null>(null);

  useEffect(() => {
    if (!userId) return;
    let cancelled = false;
    Promise.all([fetchProgress(getToken), fetchFavorites(getToken)]).then(
      ([progress, favorites]) => {
        if (cancelled) return;
        setData({
          userId,
          status: "ready",
          progress: Object.fromEntries(progress.map((p) => [p.guideId, p])),
          favorites,
        });
      },
      () => {
        if (!cancelled)
          setData({ userId, status: "error", progress: {}, favorites: [] });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [userId, getToken, attempt]);

  const current = userId && data && data.userId === userId ? data : null;
  // "loading" also covers the moment while sign-in itself is still being checked, so a page never
  // decides "nothing is saved" just because it asked too early
  const status: UserDataStatus =
    state.status === "loading"
      ? "loading"
      : !userId
        ? "off"
        : (current?.status ?? "loading");

  // Apply a change to the loaded data, but only if it still belongs to this visitor
  const update = useCallback(
    (change: (loaded: Loaded) => Loaded) =>
      setData((prev) => (prev && prev.userId === userId ? change(prev) : prev)),
    [userId],
  );

  const progressFor = useCallback<UserDataApi["progressFor"]>(
    (guideId) => current?.progress[guideId],
    [current],
  );

  const recentProgress = useCallback<UserDataApi["recentProgress"]>(
    () =>
      Object.values(current?.progress ?? {}).sort((a, b) =>
        b.updatedAt.localeCompare(a.updatedAt),
      ),
    [current],
  );

  const isFavorite = useCallback<UserDataApi["isFavorite"]>(
    (guideId) => current?.favorites.includes(guideId) ?? false,
    [current],
  );

  const toggleFavorite = useCallback<UserDataApi["toggleFavorite"]>(
    async (guideId) => {
      const wanted = !(current?.favorites.includes(guideId) ?? false);
      const set = (on: boolean) =>
        update((l) => ({
          ...l,
          favorites: on
            ? [...new Set([...l.favorites, guideId])]
            : l.favorites.filter((f) => f !== guideId),
        }));
      set(wanted); // show the change at once
      try {
        await setFavorite(getToken, guideId, wanted);
        return true;
      } catch {
        set(!wanted); // the server did not accept it, so put things back
        return false;
      }
    },
    [current, getToken, update],
  );

  // Kept stable on purpose: the progress saver flushes a pending save when this changes
  const saveStep = useCallback<UserDataApi["saveStep"]>(
    (guideId, step) => {
      update((l) => ({
        ...l,
        progress: {
          ...l.progress,
          [guideId]: { guideId, step, updatedAt: new Date().toISOString() },
        },
      }));
      saveProgress(getToken, guideId, step).catch(() => {
        // Saving progress is best effort. The next step change tries again.
      });
    },
    [getToken, update],
  );

  const retry = useCallback(() => {
    setData(null);
    setAttempt((n) => n + 1);
  }, []);

  const api = useMemo<UserDataApi>(
    () => ({
      status,
      progressFor,
      recentProgress,
      isFavorite,
      toggleFavorite,
      saveStep,
      retry,
    }),
    [
      status,
      progressFor,
      recentProgress,
      isFavorite,
      toggleFavorite,
      saveStep,
      retry,
    ],
  );

  return (
    <UserDataContext.Provider value={api}>{children}</UserDataContext.Provider>
  );
}
