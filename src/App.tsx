import { GuideViewer } from './components/sections/GuideViewer'

export default function App() {
  return (
    <div className="min-h-full">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-ink focus:px-4 focus:py-2 focus:text-sm focus:text-paper"
      >
        Skip to guide
      </a>
      <header className="border-b border-ink/10 bg-paper/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <span className="text-lg font-semibold tracking-tight">Tinker</span>
          <span className="text-sm text-ink/60">Repair guides, in 3D</span>
        </div>
      </header>
      <GuideViewer />
    </div>
  )
}