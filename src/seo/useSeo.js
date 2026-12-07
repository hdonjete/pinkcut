import { useEffect } from 'react';
import { headTags } from './site';

// Keeps <title>, meta tags, canonical link and JSON-LD in sync with the current page.
// Tags written by the build step carry data-seo too, so they are replaced, not duplicated.
const useSeo = (seo) => {
  const key = JSON.stringify(seo);

  useEffect(() => {
    const current = JSON.parse(key);
    document.title = current.title;

    document.head.querySelectorAll('[data-seo]').forEach((el) => el.remove());

    for (const { tag, attrs } of headTags(current)) {
      const el = document.createElement(tag);
      for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
      el.setAttribute('data-seo', '');
      document.head.appendChild(el);
    }

    for (const data of current.jsonLd || []) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-seo', '');
      script.textContent = JSON.stringify(data);
      document.head.appendChild(script);
    }
  }, [key]);
};

export default useSeo;
