import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

interface SEOHeadProps {
  title: string;
  description?: string;
  image?: string;
  type?: 'website' | 'article';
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

export function SEOHead({
  title,
  description,
  image = '/assets/hero-marking.webp',
  type = 'website',
}: SEOHeadProps) {
  const { pathname } = useLocation();

  useEffect(() => {
    const canonical = `${SITE_URL}${pathname === '/' ? '/' : pathname}`;
    const absImage = image.startsWith('http') ? image : `${SITE_URL}${image}`;

    document.title = title;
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
  }, [title, description, image, type, pathname]);

  return null;
}
