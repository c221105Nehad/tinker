type Props = { src: string; alt: string; note?: string }

// The step image in the same frame the 3D viewer uses. Shown while the 3D code
// downloads, and as the fallback if that download fails.
export function ViewerSkeleton({ src, alt, note = 'Loading 3D viewer…' }: Props) {
  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-ink/5">
      <img src={src} alt={alt} className="h-full w-full object-cover" />
      <p
        role="status"
        className="absolute bottom-3 left-3 rounded-full bg-ink/80 px-3 py-1 text-xs text-paper"
      >
        {note}
      </p>
    </div>
  )
}