// GitHub Pages serves static files only. Copy index.html to <route>.html for
// every app route so /start or /b/afya-bora-clinic load directly with a 200,
// and to 404.html so any other path still opens the app.
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

const dist = 'dist';
const index = join(dist, 'index.html');
const dataSrc = readFileSync('src/data.ts', 'utf8');
const slugs = [...dataSrc.matchAll(/slug: '([^']+)'/g)].map((m) => m[1]);

const routes = ['start', 'c', 'directory', 'dashboard', 'account', 'v', 'admin'];
for (const slug of slugs) routes.push(`b/${slug}`, `b/${slug}/card`);

for (const route of routes) {
  // route.html lets GitHub Pages serve /route with no redirect, keeping ?d= intact.
  const target = join(dist, `${route}.html`);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(index, target);
}
// A route that is also a folder (b/<slug>/ holds card.html) gets an
// index.html too, whichever way the host resolves it.
for (const slug of slugs) copyFileSync(index, join(dist, 'b', slug, 'index.html'));
copyFileSync(index, join(dist, '404.html'));
console.log(`postbuild: ${routes.length} routes + 404.html`);

// The staging site must never appear in search results or claim the live domain.
if (process.env.VITE_DEPLOY_ENV === 'staging') {
  writeFileSync(join(dist, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  rmSync(join(dist, 'sitemap.xml'), { force: true });
  rmSync(join(dist, 'CNAME'), { force: true });
  console.log('postbuild: staging build, robots.txt blocks indexing');
} else {
  // GitHub Pages cannot use _headers, so keep the live site free of it.
  rmSync(join(dist, '_headers'), { force: true });
  rmSync(join(dist, '_redirects'), { force: true });
}
