import { createContext } from "react";
import type { ProgressEntry } from "../data/userTypes";

export type UserDataStatus =
  | "off" // nobody is signed in, so there is nothing to load
  | "loading"
  | "ready"
  | "error";

export type UserDataApi = {
  status: UserDataStatus;
  progressFor: (guideId: string) => ProgressEntry | undefined;
  recentProgress: () => ProgressEntry[]; // newest first
  isFavorite: (guideId: string) => boolean;
  // Changes at once, then confirms with the server. Resolves false (and undoes the change) if it fails.
  toggleFavorite: (guideId: string) => Promise<boolean>;
  // Remembers the step at once and tells the server in the background. Never throws.
  saveStep: (guideId: string, step: number) => void;
  retry: () => void;
};

export const UserDataContext = createContext<UserDataApi | null>(null);
