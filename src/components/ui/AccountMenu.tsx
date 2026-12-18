import { Link } from "react-router-dom";
import { useAuth } from "../../auth/useAuth";

export function AccountMenu() {
  const { state, signOut } = useAuth();

  // While we find out, and when sign-in is switched off, show nothing rather than something that flickers
  if (state.status === "loading" || state.status === "unavailable") return null;

  if (state.status === "signedOut") {
    return (
      <Link
        to="/sign-in"
        className="text-sm font-medium text-ink hover:underline"
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3 text-sm">
      <Link to="/account" className="font-medium text-ink hover:underline">
        {state.user.name}
      </Link>
      <button
        type="button"
        onClick={() => void signOut()}
        className="text-ink/70 hover:text-ink hover:underline"
      >
        Sign out
      </button>
    </div>
  );
}
