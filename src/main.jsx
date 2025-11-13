import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { LanguageProvider } from './i18n/LanguageContext'
import ErrorBoundary from './components/ErrorBoundary'
import App from './App'
import './styles.css'

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Could not find root element to mount to')
}

try {
  const root = createRoot(rootElement)
  root.render(
    <React.StrictMode>
      <ErrorBoundary>
        <BrowserRouter>
          <LanguageProvider>
            <App />
          </LanguageProvider>
        </BrowserRouter>
      </ErrorBoundary>
    </React.StrictMode>
  )
} catch (error) {
  console.error('Failed to render app:', error)
  rootElement.innerHTML = `
    <div style="padding: 20px; color: white; font-family: system-ui; background: #0f1724; min-height: 100vh;">
      <h1 style="color: #ff9aa2;">Error loading app</h1>
      <p>${error.message}</p>
      <pre style="background: rgba(255,255,255,0.1); padding: 10px; border-radius: 4px; overflow: auto; color: #e6eef8;">${error.stack}</pre>
    </div>
  `
}
