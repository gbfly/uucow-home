import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { applyThemeToDocument, getSavedTheme } from './lib/theme.ts'

applyThemeToDocument(getSavedTheme())

const rootElement = document.getElementById('root')

if (!rootElement) {
  throw new Error('Root element #root not found.')
}

const appElement = (
  <StrictMode>
    <App />
  </StrictMode>
)

if (rootElement.hasChildNodes() && rootElement.firstElementChild !== null) {
  hydrateRoot(rootElement, appElement)
} else {
  createRoot(rootElement).render(appElement)
}
