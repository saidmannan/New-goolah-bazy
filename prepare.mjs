// Builds the www/ folder: bundles three.js locally and adds a strict security policy.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
mkdirSync('www', { recursive: true });
const CDN = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const res = await fetch(CDN);
if (!res.ok) throw new Error('three.js download failed: ' + res.status);
const js = await res.text();
if (js.length < 100000) throw new Error('three.js looks incomplete');
writeFileSync('www/three.min.js', js);
let html = readFileSync('index.html', 'utf8');
if (!html.includes(CDN)) throw new Error('three.js tag not found in index.html');
html = html.replace(CDN, 'three.min.js');
const csp = "default-src 'self' data: blob:; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'self' https://*.firebaseio.com wss://*.firebaseio.com https://*.googleapis.com; object-src 'none'; base-uri 'self'; form-action 'none'";
const meta = '<meta http-equiv="Content-Security-Policy" content="' + csp + '"><meta name="referrer" content="no-referrer">';
html = html.replace('<head>', '<head>' + meta);
writeFileSync('www/index.html', html);
console.log('www ready');
