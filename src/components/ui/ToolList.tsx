export function ToolList({ tools }: { tools: string[] }) {
  if (tools.length === 0) {
    return <p className="text-sm text-ink/60">No tools required for this step.</p>
  }
  return (
    <ul className="space-y-1 text-sm">
      {tools.map((tool) => (
        <li key={tool} className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {tool}
        </li>
      ))}
    </ul>
  )
}