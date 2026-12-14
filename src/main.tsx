import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'
import { previewBranch } from './lib/preview'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (previewBranch) document.title = 'Preview · Clearhead'

// Previews share the live site's address, so they leave its offline cache alone.
if ('serviceWorker' in navigator && import.meta.env.PROD && !previewBranch) {
  window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}))
}
