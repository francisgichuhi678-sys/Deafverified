import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { applyDisplayPrefs } from './lib/displayPrefs';

// Text size and contrast are set before the first paint, so the page does not jump.
applyDisplayPrefs();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);
