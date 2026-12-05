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
let html = readFileSync('index.html', 'utf8');
const THREE = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
if (!html.includes(THREE)) throw new Error('three.js tag not found in index.html');
await grab(THREE, 'three.min.js', 100000);
html = html.replace(THREE, 'three.min.js');
for (const n of ['app', 'auth', 'database']) {
  const url = html.match(new RegExp('https://www\\.gstatic\\.com/firebasejs/[0-9.]+/firebase-' + n + '-compat\\.js'));
  if (!url) throw new Error('firebase-' + n + ' tag not found in index.html');
  await grab(url[0], 'firebase-' + n + '-compat.js', 20000);
  html = html.replace(url[0], 'firebase-' + n + '-compat.js');
}
const csp = "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' https://*.firebasedatabase.app wss://*.firebasedatabase.app https://*.firebaseio.com wss://*.firebaseio.com https://*.googleapis.com; object-src 'none'; base-uri 'self'; form-action 'none'";
const meta = '<meta http-equiv="Content-Security-Policy" content="' + csp + '"><meta name="referrer" content="no-referrer">';
html = html.replace('<head>', '<head>' + meta);
writeFileSync('www/index.html', html);
console.log('www ready');
