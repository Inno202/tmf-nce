// GitHub Pages has no server routing. Serving the app for unknown addresses (404.html)
// lets links like /tmf-nce/song-list open the right page directly.
import { copyFileSync, writeFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
writeFileSync('dist/.nojekyll', '');
// The domain GitHub Pages serves the site on (written as a CNAME file it reads).
if (process.env.SITE_DOMAIN) writeFileSync('dist/CNAME', process.env.SITE_DOMAIN + '\n');
// Preview builds keep search engines out entirely; the live site only hides private pages.
writeFileSync('dist/robots.txt', process.env.NOINDEX === 'true'
  ? 'User-agent: *\nDisallow: /\n'
  : 'User-agent: *\nDisallow: /admin\nDisallow: /account\n');
console.log('404.html, .nojekyll, robots.txt' + (process.env.SITE_DOMAIN ? ', CNAME (' + process.env.SITE_DOMAIN + ')' : '') + ' written');
