// GitHub Pages has no server routing. Serving the app for unknown addresses (404.html)
// lets links like /tmf-nce/song-list open the right page directly.
import { readFileSync, writeFileSync } from 'node:fs';
// (Without the home page's photo preload: other addresses have their own pictures.)
writeFileSync('dist/404.html', readFileSync('dist/index.html', 'utf8').replace(/\s*<link rel="preload" as="image"[^>]*>/, ''));
writeFileSync('dist/.nojekyll', '');
// The domain GitHub Pages serves the site on (written as a CNAME file it reads).
if (process.env.SITE_DOMAIN) writeFileSync('dist/CNAME', process.env.SITE_DOMAIN + '\n');
// Preview builds keep search engines out entirely; the live site only hides private pages.
writeFileSync('dist/robots.txt', process.env.NOINDEX === 'true'
  ? 'User-agent: *\nDisallow: /\n'
  : 'User-agent: *\nDisallow: /admin\nDisallow: /account\n');
console.log('404.html, .nojekyll, robots.txt' + (process.env.SITE_DOMAIN ? ', CNAME (' + process.env.SITE_DOMAIN + ')' : '') + ' written');
