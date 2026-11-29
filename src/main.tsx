import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { FiaProvider } from './store/FiaContext';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <FiaProvider>
      <App />
    </FiaProvider>
  </StrictMode>
);
