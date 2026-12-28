import { useState, type FormEvent } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { WhatsAppIcon } from '../components/ui/WhatsAppIcon';
import { buildBreadcrumbSchema, SEOHead } from '../components/layout/SEOHead';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { trackEvent } from '../lib/analytics';
import { dataService } from '../lib/dataService';
import { SERVICE_TYPES } from '../types';

export function ContactPage() {
  const { t } = useLanguage();
  const { settings, notifyDataChanged } = useSite();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [serviceType, setServiceType] = useState<string>(SERVICE_TYPES[0]);
  const [message, setMessage] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) return;
    if (!name.trim() || !phone.trim() || !message.trim()) {
      setError('Please fill in your name, phone number, and project details.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await dataService.submitInquiry({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        serviceType,
        message: message.trim(),
      });
      trackEvent('quote_submit', { service_type: serviceType });
      notifyDataChanged();
      setSubmitted(true);
      setName('');
      setPhone('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please call us directly.');
    } finally {
      setSubmitting(false);
    }
  };

  const waUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    'Hello Road Safety Solutions, I would like to request a quote.'
  )}`;

  return (
    <>
      <SEOHead
        title="Contact & Free Quote | Road Marking BD — Call 01710-400780"
        description="Request a free thermoplastic road marking quotation or site visit in Bangladesh. Offices in Pabna & Naogaon. Call or WhatsApp 01710-400780."
        jsonLd={buildBreadcrumbSchema([
          { name: 'Home', path: '/' },
          { name: 'Contact Us', path: '/contact' },
        ])}
      />

      <section className="bg-asphalt-900 text-white py-14 sm:py-16 relative overflow-hidden">
        <div className="absolute inset-0 asphalt-grid opacity-40" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-signal-400">
            {t.contactPage.eyebrow}
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            {t.contactPage.title}
          </h1>
          <p className="text-slate-300 max-w-2xl text-sm sm:text-base">
            {t.contactPage.subtitle}
          </p>
        </div>
      </section>

      <section className="py-12 sm:py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Form */}
          <div className="lg:col-span-7">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-9">
              <h2 className="text-2xl font-extrabold text-asphalt-900 mb-6">
                {t.contactPage.formTitle}
              </h2>

              {submitted ? (
                <div className="rounded-2xl bg-brand-50 border border-brand-200 p-8 text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-brand-600 mx-auto" />
                  <h3 className="text-xl font-bold text-brand-900">{t.contactPage.successTitle}</h3>
                  <p className="text-sm text-brand-800">{t.contactPage.successDesc}</p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-2 rounded-xl bg-brand-600 text-white px-5 py-2.5 text-sm font-semibold"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {/* Anti-spam honeypot */}
                  <input
                    type="text"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.contactPage.nameLabel} *
                      </label>
                      <input
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.contactPage.phoneLabel} *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.contactPage.emailLabel}
                      </label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-2.5 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        {t.contactPage.serviceLabel}
                      </label>
                      <select
                        value={serviceType}
                        onChange={(e) => setServiceType(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
                      >
                        {SERVICE_TYPES.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      {t.contactPage.messageLabel} *
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 focus:bg-white px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15 resize-y"
                    />
                  </div>

                  {error && <p className="text-sm text-red-600 font-medium">{error}</p>}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white px-7 py-3.5 text-sm font-semibold shadow-md shadow-brand-600/20 transition-all"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? t.contactPage.submitting : t.contactPage.submitBtn}</span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Contact Info */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
              <div className="p-3.5 rounded-2xl bg-slate-50 space-y-2.5">
                <div className="flex items-center gap-3.5">
                  <div className="w-11 h-11 rounded-xl bg-brand-600 text-white flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs text-slate-500 font-medium">Direct Phone</p>
                    <a
                      href={`tel:${settings.phoneHref}`}
                      onClick={() => trackEvent('phone_click', { location: 'contact_card' })}
                      className="block text-base font-bold text-asphalt-900 hover:text-brand-700 transition-colors"
                    >
                      {settings.phone}
                    </a>
                    {(settings.secondaryPhones || []).map((num) => (
                      <a
                        key={num}
                        href={`tel:+88${num.replace(/\D/g, '').replace(/^88/, '')}`}
                        onClick={() => trackEvent('phone_click', { location: 'contact_card_secondary' })}
                        className="block text-sm font-bold text-asphalt-800 hover:text-brand-700 transition-colors"
                      >
                        {num}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                onClick={() => trackEvent('whatsapp_click', { location: 'contact_card' })}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
                  <WhatsAppIcon className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-500 font-medium">WhatsApp Chat</p>
                  <p className="text-base font-bold text-asphalt-900">{settings.phone}</p>
                </div>
              </a>

              <a
                href={`mailto:${settings.email}`}
                className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 hover:bg-brand-50 transition-colors"
              >
                <div className="w-11 h-11 rounded-xl bg-asphalt-800 text-white flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-slate-500 font-medium">Email</p>
                  <p className="text-sm font-bold text-asphalt-900 truncate">{settings.email}</p>
                </div>
              </a>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-signal-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-asphalt-900 text-sm">{t.contactPage.office1Title}</p>
                  <p className="text-slate-600 text-sm">{settings.office1}</p>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-start gap-3">
                <MapPin className="w-5 h-5 text-signal-500 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-asphalt-900 text-sm">{t.contactPage.office2Title}</p>
                  <p className="text-slate-600 text-sm">{settings.office2}</p>
                </div>
              </div>
            </div>

            <div className="bg-asphalt-900 text-white rounded-3xl p-6 space-y-3">
              <h3 className="font-bold text-base">{t.contactPage.talkAboutTitle}</h3>
              <ul className="space-y-2 text-sm text-slate-300">
                {t.contactPage.talkAboutItems.map((item) => (
                  <li key={item} className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-signal-400 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
