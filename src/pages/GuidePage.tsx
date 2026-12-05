import { useParams } from 'react-router-dom'
import { getGuide } from '../data/guides'
import { GuideViewer } from '../components/sections/GuideViewer'
import { NotFoundPage } from './NotFoundPage'
import { useDocumentTitle } from '../lib/useDocumentTitle'

export function GuidePage() {
  const { id } = useParams<{ id: string }>()
  const guide = id ? getGuide(id) : undefined

  useDocumentTitle(guide ? `${guide.title} — Tinker` : 'Page not found — Tinker')

  if (!guide) return <NotFoundPage />
  return <GuideViewer guide={guide} />
}