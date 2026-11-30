import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import './index.css';
import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FiaProvider } from './store/FiaContext';

if (
  typeof window !== 'undefined' &&
  window.location.hostname !== 'appassets.androidplatform.net'
) {
  registerSW({ immediate: true });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <FiaProvider>
        <App />
      </FiaProvider>
    </ErrorBoundary>
  </StrictMode>
);
