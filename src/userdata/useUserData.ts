import { useContext } from "react";
import { UserDataContext } from "./context";
import type { UserDataApi } from "./context";

export function useUserData(): UserDataApi {
  const api = useContext(UserDataContext);
  if (!api)
    throw new Error("useUserData must be used inside <UserDataProvider>");
  return api;
}
