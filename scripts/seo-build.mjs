// Runs after `vite build`. For every page it writes an HTML file whose <head> already has
// the right title, description, social-preview and structured-data tags, so crawlers and
// link previews (WhatsApp, Facebook, X, LinkedIn), which often don't run JavaScript, see them.
// Also writes sitemap.xml and robots.txt.
//
//   node scripts/seo-build.mjs [outDir]     (default: dist)
//
// Nginx serves /editor from editor.html and /blog/3 from blog/3.html (see deploy/nginx.conf).

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { SITE, PAGES, pageSeo, faqSeo, blogPostSeo, blogPostPath, notFoundSeo, headTags, absoluteUrl } from '../src/seo/site.js';
import { blogData } from '../src/data/blogData.js';
import { faqs } from '../src/data/helpData.js';

const outDir = process.argv[2] || 'dist';
const template = readFileSync(join(outDir, 'index.html'), 'utf8');

const START = '<!-- seo:start -->';
const END = '<!-- seo:end -->';
if (!template.includes(START) || !template.includes(END)) {
  throw new Error(`index.html in ${outDir} has no ${START} … ${END} block`);
}

const escapeAttr = (v) =>
  String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escapeText = (v) => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// Safe inside <script>: no "</script>" can appear
const jsonForScript = (data) => JSON.stringify(data).replace(/</g, '\\u003c');

const renderHead = (seo) => {
  const lines = [`<title>${escapeText(seo.title)}</title>`];
  for (const { tag, attrs } of headTags(seo)) {
    const a = Object.entries(attrs).map(([k, v]) => `${k}="${escapeAttr(v)}"`).join(' ');
    lines.push(`<${tag} ${a} data-seo />`);
  }
  for (const data of seo.jsonLd || []) {
    lines.push(`<script type="application/ld+json" data-seo>${jsonForScript(data)}</script>`);
  }
  return lines.map((l) => '    ' + l).join('\n');
};

const pageFile = (path) => (path === null ? '404.html' : path === '/' ? 'index.html' : path.slice(1) + '.html');

const pages = [
  ...Object.keys(PAGES).map((path) => (path === '/help' ? faqSeo(faqs) : pageSeo(path))),
  ...blogData.map(blogPostSeo),
  notFoundSeo(), // 404.html: served by Nginx with a real 404 status for unknown URLs
];

for (const seo of pages) {
  const html = template.replace(
    new RegExp(`${START}[\\s\\S]*?${END}`),
    `${START}\n${renderHead(seo)}\n    ${END}`
  );
  const file = join(outDir, pageFile(seo.path));
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
}

// ---------- sitemap.xml ----------
const today = new Date().toISOString().slice(0, 10);
const postDate = (post) => {
  const d = new Date(post.date);
  return Number.isNaN(d.getTime()) ? today : d.toISOString().slice(0, 10);
};
const urls = [
  { loc: '/', priority: '1.0', changefreq: 'weekly' },
  { loc: '/editor', priority: '0.9', changefreq: 'monthly' },
  { loc: '/templates', priority: '0.7', changefreq: 'monthly' },
  { loc: '/blog', priority: '0.7', changefreq: 'weekly' },
  { loc: '/help', priority: '0.6', changefreq: 'monthly' },
  ...blogData.map((post) => ({ loc: blogPostPath(post), priority: '0.6', changefreq: 'yearly', lastmod: postDate(post) })),
  { loc: '/privacy', priority: '0.2', changefreq: 'yearly' },
  { loc: '/terms', priority: '0.2', changefreq: 'yearly' },
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${absoluteUrl(u.loc)}</loc>
    <lastmod>${u.lastmod || today}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
writeFileSync(join(outDir, 'sitemap.xml'), sitemap);

// ---------- robots.txt ----------
writeFileSync(join(outDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}/sitemap.xml\n`);

console.log(`SEO: wrote ${pages.length} pages, sitemap.xml (${urls.length} URLs) and robots.txt to ${outDir}/`);
