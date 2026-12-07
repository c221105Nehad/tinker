const VIEW3D_KEY = 'tinker:view3d'

// Visitors who asked their browser to save data should not get a 1 MB 3D engine by default
function saveDataIsOn(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
  return connection?.saveData === true
}

export function readView3d(): boolean {
  try {
    const saved = localStorage.getItem(VIEW3D_KEY)
    if (saved !== null) return saved === 'true'
  } catch {
    // Storage can be blocked (private mode, strict settings). Fall through to the default.
  }
  return !saveDataIsOn()
}

export function writeView3d(value: boolean): void {
  try {
    localStorage.setItem(VIEW3D_KEY, String(value))
  } catch {
    // Not saving is fine, the choice still works for this visit
  }
}