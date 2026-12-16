// Which database is a script about to touch? Prints the host only, never the password.
export function describeTarget(url = process.env.DATABASE_URL): string {
  if (!url) return '(DATABASE_URL is not set)'
  try {
    return new URL(url).host
  } catch {
    return '(DATABASE_URL is not a valid address)'
  }
}