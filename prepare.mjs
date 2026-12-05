// Builds the www/ folder: bundles three.js and Firebase locally and adds a strict security policy.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
mkdirSync('www', { recursive: true });
async function grab(url, name, min) {
  const r = await fetch(url);
  if (!r.ok) throw new Error(name + ' download failed: ' + r.status);
  const t = await r.text();
  if (t.length < min) throw new Error(name + ' looks incomplete');
  writeFileSync('www/' + name, t);
}
const THREE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
await grab(THREE, 'three.min.js', 100000);
const FV = '10.14.1';
for (const n of ['app', 'auth', 'database']) {
  await grab('https://www.gstatic.com/firebasejs/' + FV + '/firebase-' + n + '-compat.js', 'firebase-' + n + '-compat.js', 20000);
}
let html = readFileSync('index.html', 'utf8');
if (!html.includes(THREE)) throw new Error('three.js tag not found in index.html');
html = html.replace(THREE, 'three.min.js');
html = html.replace('<!--FIREBASE-->', ['app', 'auth', 'database'].map(n => '<script src="firebase-' + n + '-compat.js"></script>').join(''));
const csp = "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' https://*.firebasedatabase.app wss://*.firebasedatabase.app https://*.firebaseio.com wss://*.firebaseio.com https://*.googleapis.com; object-src 'none'; base-uri 'self'; form-action 'none'";
const meta = '<meta http-equiv="Content-Security-Policy" content="' + csp + '"><meta name="referrer" content="no-referrer">';
html = html.replace('<head>', '<head>' + meta);
writeFileSync('www/index.html', html);
console.log('www ready');
