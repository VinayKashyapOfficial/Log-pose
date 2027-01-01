import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/** Injects a strict Content-Security-Policy meta tag on production builds only (100% local, zero external APIs). */
const productionCspPlugin = (): Plugin => ({
  name: 'inject-production-csp',
  apply: 'build',
  transformIndexHtml(html) {
    const csp = [
      "default-src 'self'",
      "script-src 'self'",
      "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
      "font-src 'self' https://fonts.gstatic.com data:",
      "img-src 'self' data: blob:",
      "connect-src 'self'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; ');
    return html.replace(
      '</head>',
      `    <meta http-equiv="Content-Security-Policy" content="${csp}" />\n  </head>`
    );
  },
});

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), productionCspPlugin()],
  server: {
    port: 5173,
    open: false,
  },
});
