import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/index.css'
import LabsApp from './LabsApp'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LabsApp />
  </StrictMode>,
)