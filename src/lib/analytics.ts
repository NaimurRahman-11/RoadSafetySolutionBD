declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_ID = import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined;
const STORAGE_MODE = (import.meta.env.VITE_STORAGE_MODE as string | undefined) || 'local';

let initialized = false;

export function initAnalytics(): void {
  if (initialized || !GA_ID || STORAGE_MODE === 'local') return;
  if (window.location.pathname.startsWith('/admin')) return;

  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer?.push(args);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, { send_page_view: false });
  initialized = true;
}

export function trackPageView(path: string, title?: string): void {
  if (!GA_ID || path.startsWith('/admin') || typeof window.gtag !== 'function') return;
  window.gtag('event', 'page_view', {
    page_path: path,
    page_title: title || document.title,
  });
}

export function trackEvent(
  eventName: 'phone_click' | 'whatsapp_click' | 'quote_submit' | 'project_view' | 'gallery_lightbox_open',
  params?: Record<string, string | number | boolean>
): void {
  if (!GA_ID || typeof window.gtag !== 'function') return;
  window.gtag('event', eventName, params);
}
