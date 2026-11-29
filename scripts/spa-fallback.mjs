// GitHub Pages has no server routing. Serving the app for unknown addresses (404.html)
// lets links like /tmf-nce/song-list open the right page directly.
import { copyFileSync, writeFileSync } from 'node:fs';
copyFileSync('dist/index.html', 'dist/404.html');
writeFileSync('dist/.nojekyll', '');
console.log('404.html and .nojekyll written');
