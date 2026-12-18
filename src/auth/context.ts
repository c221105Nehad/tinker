import { createContext } from "react";

export type AuthUser = { id: string; email: string; name: string };

export type AuthState =
  | { status: "loading" }
  | { status: "unavailable" } // sign-in is not configured for this deployment
  | { status: "signedOut" }
  | { status: "signedIn"; user: AuthUser };

export type AuthApi = {
  state: AuthState;
  // These resolve to null on success, or a message that is safe to show the visitor
  signIn: (email: string, password: string) => Promise<string | null>;
  signUp: (
    name: string,
    email: string,
    password: string,
  ) => Promise<string | null>;
  signOut: () => Promise<void>;
  // A fresh sign-in token for calling our own API, or null when signed out
  getToken: () => Promise<string | null>;
};

export const AuthContext = createContext<AuthApi | null>(null);
