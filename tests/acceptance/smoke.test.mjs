import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const distDir = path.join(root, 'dist');

test('dist/index.html exists and uses relative paths safe for GitHub Pages subpaths', () => {
  const indexPath = path.join(distDir, 'index.html');
  assert.ok(fs.existsSync(indexPath), 'dist/index.html must exist after build');
  const html = fs.readFileSync(indexPath, 'utf8');
  assert.match(html, /<html/i);
  assert.doesNotMatch(html, /(?:src|href)=["']\/assets\//i, 'built HTML must not use root-absolute /assets/ paths');
  assert.match(html, /manifest\.json/);
});

test('PWA manifest.json and icons are valid in dist/', () => {
  const manifestPath = path.join(distDir, 'manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'dist/manifest.json must exist');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
  for (const icon of manifest.icons) {
    const cleanRel = icon.src.replace(/^\.\//, '');
    const iconFile = path.join(distDir, cleanRel);
    assert.ok(fs.existsSync(iconFile), `manifest icon missing: ${cleanRel}`);
    assert.ok(fs.statSync(iconFile).size > 100, `manifest icon empty: ${cleanRel}`);
  }
});

test('Service Worker sw.js exists and uses subpath-safe relative URLs', () => {
  const swPath = path.join(distDir, 'sw.js');
  assert.ok(fs.existsSync(swPath), 'dist/sw.js must exist');
  const sw = fs.readFileSync(swPath, 'utf8');
  assert.match(sw, /caches\.open/);
  assert.match(sw, /\.\/index\.html/);
});
