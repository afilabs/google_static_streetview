import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { APIProvider } from '@vis.gl/react-google-maps'
import './index.css'
import App from './App'

const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {apiKey ? (
      <APIProvider apiKey={apiKey}>
        <App />
      </APIProvider>
    ) : (
      <main className="setup-notice">
        <h1>Missing API key</h1>
        <p>
          Copy <code>.env.example</code> to <code>.env</code>, set{' '}
          <code>VITE_GOOGLE_MAPS_API_KEY</code> and restart the dev server.
        </p>
      </main>
    )}
  </StrictMode>,
)
