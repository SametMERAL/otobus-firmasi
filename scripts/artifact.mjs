// Turns the single-file Vite build into an Artifact page fragment
// (the Artifact host adds its own doctype/html/head/body skeleton).
import { readFileSync, writeFileSync } from 'node:fs';

const html = readFileSync('dist/index.html', 'utf8');
const head = html.match(/<head>([\s\S]*?)<\/head>/)[1];
const body = html.match(/<body>([\s\S]*?)<\/body>/)[1];
const keep = head
  .replace(/<meta charset[^>]*>/i, '')
  .replace(/<meta name="viewport"[^>]*>/i, '')
  // PWA etiketleri sadece GitHub Pages sürümü için
  .replace(/<link rel="(manifest|apple-touch-icon)"[^>]*>/gi, '')
  .replace(/<meta name="(apple-mobile-web-app[^"]*|mobile-web-app-capable|theme-color)"[^>]*>/gi, '');
const out = `<meta name="claude:viewport-fit-sides" content="cover">\n${keep.trim()}\n${body.trim()}\n`;
writeFileSync('dist/artifact.html', out);
console.log('dist/artifact.html', (out.length / 1024).toFixed(1) + ' KB');
