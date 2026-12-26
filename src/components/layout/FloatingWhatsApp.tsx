import { MessageCircle } from 'lucide-react';
import { useSite } from '../../context/SiteContext';
import { trackEvent } from '../../lib/analytics';

export function FloatingWhatsApp() {
  const { settings } = useSite();
  const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    'Hello Road Safety Solutions! I would like to inquire about thermoplastic road marking services.'
  )}`;

  return (
    <a
      href={waUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      onClick={() => trackEvent('whatsapp_click', { location: 'floating_button' })}
      className="fixed bottom-5 right-5 z-40 group flex items-center gap-2 rounded-full bg-[#25D366] hover:bg-[#1fbd5a] text-white shadow-lg shadow-emerald-900/30 px-4 py-3 transition-all hover:scale-105"
    >
      <MessageCircle className="w-5 h-5 fill-current" />
      <span className="text-sm font-semibold hidden sm:inline">WhatsApp</span>
    </a>
  );
}
