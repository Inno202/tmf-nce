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
  "img-src 'self' data: blob: https://res.cloudinary.com https://firebasestorage.googleapis.com https://*.googleusercontent.com https://www.google.com",
  "frame-src 'self' https://" + firebaseConfig.authDomain + " https://www.google.com/recaptcha/ https://recaptcha.google.com/recaptcha/ blob:",
  `connect-src 'self' https://api.cloudinary.com https://*.googleapis.com https://firebasestorage.googleapis.com${mode === 'emulator' ? ' http://127.0.0.1:8080 http://127.0.0.1:9099 http://127.0.0.1:9199' : ''}`,
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  'upgrade-insecure-requests',
].join('; ');

// The address the site is published at, for link previews (WhatsApp, Facebook, X).
const siteUrl = process.env.SITE_DOMAIN ? `https://${process.env.SITE_DOMAIN}` : '';

// Pages people link to directly. Each gets its own copy of the page shell, so search
// engines and link previews get a normal answer instead of GitHub's "not found".
const ROUTES = ['about', 'rules', 'prescribed-music', 'events', 'results', 'gallery', 'news', 'sponsors', 'contact', 'register', 'account', 'login', 'legal', 'admin'];
// The header photo of each page, so the browser starts fetching it straight away.
const HERO: Record<string, string> = {
  '': 'stage-black', about: 'choir-coral', rules: 'choir-rehearsal', 'prescribed-music': 'choir-theatre', events: 'orchestra-choir',
  results: 'stage-eswatini', gallery: 'stage-eswatini', news: 'stage-black', sponsors: 'choir-red', contact: 'choir-navy', register: 'choir-white',
};
const preload = (route: string) => {
  const h = HERO[route];
  return h ? `<link rel="preload" as="image" href="/photos/${h}.webp" imagesrcset="/photos/${h}-sm.webp 800w, /photos/${h}.webp 1600w" imagesizes="100vw" fetchpriority="high" />\n    ` : '';
};
let outDir = 'dist';
const routesPlugin = (): Plugin => ({
  name: 'tmf-route-pages',
  apply: 'build',
  configResolved(c) { outDir = c.build.outDir; },
  async closeBundle() {
    const fs = await import('node:fs');
    const path = await import('node:path');
    const out = path.resolve(outDir);
    const index = path.join(out, 'index.html');
    if (!fs.existsSync(index)) return;
    const html = fs.readFileSync(index, 'utf8');
    for (const r of ROUTES) {
      fs.mkdirSync(path.join(out, r), { recursive: true });
      fs.writeFileSync(path.join(out, r, 'index.html'), html
        .replace('<meta property="og:url" content="' + siteUrl + '/" />', '<meta property="og:url" content="' + siteUrl + '/' + r + '" />')
        .replace('</title>', '</title>\n    ' + preload(r).trim()));
    }
    fs.writeFileSync(index, html.replace('</title>', '</title>\n    ' + preload('').trim()));
  },
});

const cspPlugin = (mode: string): Plugin => ({
  name: 'tmf-csp',
  apply: 'build',
  transformIndexHtml: (html) =>
    html
      .replace('<meta charset="UTF-8" />', `<meta charset="UTF-8" />\n    <meta http-equiv="Content-Security-Policy" content="${csp(mode)}" />${noindex ? '\n    <meta name="robots" content="noindex, nofollow" />' : ''}`)
      .replace('<meta property="og:type" content="website" />', `<meta property="og:type" content="website" />${siteUrl ? `\n    <meta property="og:url" content="${siteUrl}/" />\n    <meta property="og:image" content="${siteUrl}/og.jpg" />\n    <meta property="og:image:width" content="1200" />\n    <meta property="og:image:height" content="630" />\n    <meta property="og:image:alt" content="A choir on the TMF-NCE stage: Thousands of voices. One stage." />` : ''}\n    <meta name="twitter:card" content="summary_large_image" />`),
});

export default defineConfig(({ mode }) => ({
  base,
  plugins: [react(), tailwindcss(), cspPlugin(mode), routesPlugin()],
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
