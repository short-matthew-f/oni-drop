// Build a versioned, all-local Pages site with no dependencies.
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';
import { readdirSync, mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
const root = dirname(fileURLToPath(import.meta.url));
const out = resolve(root, '_site');
const files = new Map();
function collect(dir = '') {
  for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
    const path = dir + entry.name;
    if (entry.name.startsWith('.')) continue;
    if (entry.isDirectory() && (dir || path === 'assets')) collect(path + '/');
    if (!entry.isFile() || path === 'sw.js') continue;
    if (!dir && !/^(index\.html|manifest\.webmanifest|.+\.(css|js|png|svg|ico|webp|woff2?))$/.test(path)) continue;
    files.set(path, readFileSync(join(root, path)));
  }
}
collect();
const worker = readFileSync(join(root, 'sw.js'), 'utf8');
const sha = data => createHash('sha256').update(data).digest('hex');
const checksums = () => Object.fromEntries([...files.keys()].sort().map(path => [path, sha(files.get(path))]));
const release = sha(worker + JSON.stringify(checksums())).slice(0, 16);
const html = files.get('index.html').toString();
if (!/<html\b/i.test(html)) throw Error('Missing html element');
files.set('index.html', Buffer.from(html.replace(/<html\b/i, '<html data-release="' + release + '"')));
const header = 'const RELEASE=' + JSON.stringify(release) + ', FILES=' + JSON.stringify(checksums()) + ';\n';
files.set('sw.js', header + worker);
rmSync(out, { recursive: true, force: true });
for (const [path, data] of files) {
  mkdirSync(dirname(join(out, path)), { recursive: true });
  writeFileSync(join(out, path), data);
}
console.log('Oni Drop release ' + release + ' · ' + files.size + ' files');
