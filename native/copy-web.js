// Copies the static web app (parent folder) into ./www for Capacitor.
const fs = require('fs'), path = require('path');
const src = path.resolve(__dirname, '..'), dst = path.join(__dirname, 'www');
const include = ['index.html', 'privacy-policy.html', 'style.css', 'data.js', 'mascot.js', 'analyzer.js', 'app.js', 'sw.js', 'manifest.webmanifest', 'icons', 'fonts'];
fs.rmSync(dst, { recursive: true, force: true }); fs.mkdirSync(dst);
for (const f of include) fs.cpSync(path.join(src, f), path.join(dst, f), { recursive: true });
console.log('Copied web app to', dst);
