import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource-variable/fraunces/full.css';
import '@fontsource-variable/fraunces/full-italic.css';
import '@fontsource-variable/manrope';
import '@fontsource-variable/anek-malayalam';
import '@fontsource/noto-serif-malayalam/500.css';
import './styles/tokens.css';
import './styles/base.css';
import './styles/sections.css';
import './styles/pages.css';
import App from './App.jsx';

const el = document.getElementById('root');
const tree = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);
// Prerendered pages hydrate; the dev server renders fresh.
if (el.firstElementChild) hydrateRoot(el, tree);
else createRoot(el).render(tree);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  const register = () => navigator.serviceWorker.register('/sw.js').catch(() => {});
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, { once: true });
}
