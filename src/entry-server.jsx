import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App.jsx';
import { metaFor, canonical } from './seo.js';
import { ALL_PATHS, SITE } from './data2.js';

export function render(url) {
  return renderToString(<StaticRouter location={url}><App /></StaticRouter>);
}
export { metaFor, canonical, ALL_PATHS, SITE };
