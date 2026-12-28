import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface SEOHeadProps {
  title: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>>;
  noindex?: boolean;
}

const SITE_URL =
  ((import.meta.env.VITE_SITE_URL as string | undefined) || 'https://roadsafetysolutionbd.com').replace(
    /\/$/,
    ''
  );

function setMetaTag(attr: 'name' | 'property', key: string, content: string) {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function buildBreadcrumbSchema(items: Array<{ name: string; path: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: `${SITE_URL}${item.path}`,
    })),
  };
}

export function SEOHead({
  title,
  description,
  image = '/assets/hero-marking.webp',
  type = 'website',
  jsonLd,
  noindex = false,
}: SEOHeadProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    const canonical = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
    const absImage = image.startsWith('http') ? image : `${SITE_URL}${image}`;

    document.title = title;
    setMetaTag(
      'name',
      'robots',
      noindex
        ? 'noindex, nofollow'
        : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    );
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:url', canonical);
    setMetaTag('property', 'og:image', absImage);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:image', absImage);

    if (description) {
      setMetaTag('name', 'description', description);
      setMetaTag('property', 'og:description', description);
      setMetaTag('name', 'twitter:description', description);
    }

    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement('link');
      link.rel = 'canonical';
      document.head.appendChild(link);
    }
    link.href = canonical;

    // Manage per-page JSON-LD structured data cleanly
    document.querySelectorAll('script[data-page-seo="true"]').forEach((n) => n.remove());
    if (jsonLd) {
      const list = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      list.forEach((schema) => {
        const script = document.createElement('script');
        script.type = 'application/ld+json';
        script.setAttribute('data-page-seo', 'true');
        script.textContent = JSON.stringify(schema);
        document.head.appendChild(script);
      });
    }

    return () => {
      document.querySelectorAll('script[data-page-seo="true"]').forEach((n) => n.remove());
    };
  }, [title, description, image, type, pathname, jsonLd, noindex]);

  return null;
}
