import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: { port: 5173 },
  // bundle animation libs into the prerender build (avoids CJS/ESM interop issues in Node)
  ssr: { noExternal: ['gsap', 'lenis'] },
});
