// SEO definitions shared by the app (useSeo) and the build step (scripts/seo-build.mjs).
// Plain data and functions only: no React, no imports of large data, so pages stay small.

export const SITE = {
  url: 'https://pinkcut-ai.com',
  name: 'PinkCut AI',
  image: '/og-image.png', // 1200x630 social preview
  logo: '/apple-touch-icon.png',
  locale: 'en_US',
};

const DEFAULT_DESCRIPTION =
  'Remove the background from any photo in seconds, free. Photos are never stored, and there is no sign-up or watermark. Download transparent PNGs in full HD.';

// Static pages: path -> title, description
export const PAGES = {
  '/': {
    title: 'Remove Background from Image Free – PinkCut AI',
    description: DEFAULT_DESCRIPTION,
  },
  '/editor': {
    title: 'Online Background Remover & Photo Editor – PinkCut AI',
    description:
      'Upload a JPG, PNG or WEBP and get a transparent cutout automatically. Refine edges, change the background color, resize for social media and download a full-resolution PNG.',
  },
  '/templates': {
    title: 'Free Photo Templates for Products & Social Media – PinkCut AI',
    description:
      'Try PinkCut AI on sample photos for e-commerce, Instagram posts, YouTube thumbnails and profile pictures. Remove the background in one click. Free, no sign-up.',
  },
  '/blog': {
    title: 'Background Removal Guides & Photo Editing Tips – PinkCut AI Blog',
    description:
      'Guides and tutorials on removing image backgrounds, product photography, transparent PNGs and editing photos with AI.',
  },
  '/help': {
    title: 'How to Remove a Background: Tutorial & FAQ – PinkCut AI',
    description:
      'Step-by-step tutorial and FAQ: remove an image background, refine the cutout, add a background color or shadow, and download a transparent PNG with PinkCut AI.',
  },
  '/terms': {
    title: 'Terms of Service – PinkCut AI',
    description: 'The terms for using PinkCut AI, the free online background remover.',
  },
  '/privacy': {
    title: 'Privacy Policy – PinkCut AI',
    description:
      'PinkCut AI has no accounts and never stores your photos: they are processed in memory and deleted right away. Read how we handle data.',
  },
};

export const absoluteUrl = (path) => (/^https?:/.test(path) ? path : SITE.url + path);

const truncate = (text, max = 160) => {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
};

const organization = () => ({
  '@type': 'Organization',
  name: SITE.name,
  url: SITE.url,
  logo: absoluteUrl(SITE.logo),
});

// ---------- Builders: each returns a "seo" object ----------

export const pageSeo = (path, extra = {}) => {
  const page = PAGES[path];
  const seo = { path, title: page.title, description: page.description, type: 'website', ...extra };
  if (path === '/') {
    seo.jsonLd = [
      { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE.name, url: SITE.url },
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: SITE.name,
        url: SITE.url + '/editor',
        description: DEFAULT_DESCRIPTION,
        applicationCategory: 'MultimediaApplication',
        operatingSystem: 'Any (runs in a web browser)',
        browserRequirements: 'Requires JavaScript and WebAssembly',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: [
          'Automatic AI background removal',
          'Manual erase and restore brush',
          'Background colors, effects and adjustments',
          'Canvas sizes for social media',
          'Full-resolution transparent PNG download',
        ],
      },
    ];
  }
  return seo;
};

export const faqSeo = (faqs) =>
  pageSeo('/help', {
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: faqs.map((f) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  });

export const blogPostPath = (post) => `/blog/${post.id}`;

export const blogPostSeo = (post) => {
  const date = new Date(post.date);
  const iso = Number.isNaN(date.getTime()) ? undefined : date.toISOString().slice(0, 10);
  // Larger image for social previews
  const image = post.image.replace(/w=\d+/, 'w=1200');
  return {
    path: blogPostPath(post),
    title: `${post.title} – PinkCut AI`,
    description: truncate(post.excerpt),
    image,
    type: 'article',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        image: [image],
        datePublished: iso,
        dateModified: iso,
        articleSection: post.category,
        author: organization(),
        publisher: organization(),
        mainEntityOfPage: absoluteUrl(blogPostPath(post)),
      },
      {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: SITE.url + '/' },
          { '@type': 'ListItem', position: 2, name: 'Blog', item: SITE.url + '/blog' },
          { '@type': 'ListItem', position: 3, name: post.title, item: absoluteUrl(blogPostPath(post)) },
        ],
      },
    ],
  };
};

export const notFoundSeo = () => ({
  path: null,
  title: 'Page not found – PinkCut AI',
  description: DEFAULT_DESCRIPTION,
  noindex: true,
});

// ---------- Tags ----------

/** The <head> tags for a seo object, as { tag, attrs } (title and JSON-LD handled separately). */
export const headTags = (seo) => {
  const url = seo.path ? absoluteUrl(seo.path) : null;
  const image = absoluteUrl(seo.image || SITE.image);
  const tags = [
    { tag: 'meta', attrs: { name: 'description', content: seo.description } },
    { tag: 'meta', attrs: { name: 'robots', content: seo.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large' } },
    { tag: 'meta', attrs: { property: 'og:site_name', content: SITE.name } },
    { tag: 'meta', attrs: { property: 'og:locale', content: SITE.locale } },
    { tag: 'meta', attrs: { property: 'og:type', content: seo.type || 'website' } },
    { tag: 'meta', attrs: { property: 'og:title', content: seo.title } },
    { tag: 'meta', attrs: { property: 'og:description', content: seo.description } },
    { tag: 'meta', attrs: { property: 'og:image', content: image } },
    { tag: 'meta', attrs: { name: 'twitter:card', content: 'summary_large_image' } },
    { tag: 'meta', attrs: { name: 'twitter:title', content: seo.title } },
    { tag: 'meta', attrs: { name: 'twitter:description', content: seo.description } },
    { tag: 'meta', attrs: { name: 'twitter:image', content: image } },
  ];
  if (!seo.image) {
    tags.push({ tag: 'meta', attrs: { property: 'og:image:width', content: '1200' } });
    tags.push({ tag: 'meta', attrs: { property: 'og:image:height', content: '630' } });
    tags.push({ tag: 'meta', attrs: { property: 'og:image:alt', content: 'PinkCut AI – free AI background remover' } });
  }
  if (url) {
    tags.push({ tag: 'meta', attrs: { property: 'og:url', content: url } });
    tags.push({ tag: 'link', attrs: { rel: 'canonical', href: url } });
  }
  return tags;
};
