import { GuideViewer } from './components/sections/GuideViewer'

export default function App() {
  return (
    <div className="min-h-full">
      <header className="border-b border-ink/10 bg-paper/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <span className="text-lg font-semibold tracking-tight">Tinker</span>
          <span className="text-sm text-ink/50">Repair guides, in 3D</span>
        </div>
      </header>
      <GuideViewer />
    </div>
  )
}