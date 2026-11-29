import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';
import firebaseConfig from './firebase-config.json';

// Where the site lives: at the root of its own domain (preview: tmf.clientdev.co.za,
// later tmfnce.co.za). Set BASE_PATH only to serve it from a sub-folder.
const base = process.env.BASE_PATH || '/';
// Preview builds (NOINDEX=true) tell search engines not to list the site.
const noindex = process.env.NOINDEX === 'true';

// Content-Security-Policy for the published build: scripts, frames and network calls
// may only go where the site needs them. Dev is left alone (Vite's reload uses inline code).
const csp = (mode: string) => [
  "default-src 'self'",
  "script-src 'self' https://apis.google.com https://www.gstatic.com/recaptcha/ https://www.google.com/recaptcha/",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self'",
  "img-src 'self' data: blob: https://firebasestorage.googleapis.com https://*.googleusercontent.com https://www.google.com",
  "frame-src 'self' https://" + firebaseConfig.authDomain + " https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/ blob:",
  `connect-src 'self' https://*.googleapis.com https://firebasestorage.googleapis.com${mode === 'emulator' ? ' http://127.0.0.1:8080 http://127.0.0.1:9099 http://127.0.0.1:9199' : ''}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
].join('; ');

const cspPlugin = (mode: string): Plugin => ({
  name: 'tmf-csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html.replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp(mode)}" />${noindex ? '\n    <meta name="robots" content="noindex, nofollow" />' : ''}`),
});

export default defineConfig(({ mode }) => ({
  base,
  plugins: [react(), tailwindcss(), cspPlugin(mode)],
  build: {
    // Firebase (sign-in, database, files) is one cached chunk, about 210 KB compressed.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return;
          if (id.includes('firebase')) return 'firebase';
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'react';
        },
      },
    },
  },
}));
