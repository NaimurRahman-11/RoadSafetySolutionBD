import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { ScrollReveal } from '../ui/MotionPrimitives';
import { useLanguage } from '../../context/LanguageContext';

const FAQ_DATA = {
  en: {
    eyebrow: 'Frequently Asked Questions',
    title: 'Road Marking BD — Common Questions & Cost Guide',
    subtitle:
      'Clear answers on thermoplastic road marking pricing, durability, RHD/LGED specifications, and nationwide project coverage in Bangladesh.',
    items: [
      {
        q: 'What is the price of thermoplastic road marking in Bangladesh?',
        a: 'Thermoplastic road marking cost in Bangladesh depends on line thickness (typically 1.5mm to 2.5mm), total square feet (sft) or running feet (rft), road surface condition, glass-bead reflectivity grade, and site distance. Call or WhatsApp 01710-400780 for a fast site assessment and BOQ estimate.',
      },
      {
        q: 'Why choose thermoplastic road marking over ordinary cold road paint?',
        a: 'Hot-applied thermoplastic road marking fuses directly with asphalt, dries within minutes to reopen traffic quickly, resists Bangladesh’s intense heat and monsoon rain, delivers superior night reflectivity with glass beads, and lasts 4–6 times longer than conventional liquid paint.',
      },
      {
        q: 'Do you cover all districts across Bangladesh including Dhaka?',
        a: 'Yes. With offices in Pabna and Naogaon and our own mobile hot-melt kettles and road marking machines, we execute highway, municipal, and industrial road marking projects across Rajshahi, Bogura, Naogaon, Pabna, Dhaka, Gazipur, Chattogram, and nationwide.',
      },
      {
        q: 'Are your markings compliant with RHD and LGED standards?',
        a: 'Yes. We follow Roads and Highways Department (RHD) and Local Government Engineering Department (LGED) specifications for line width, thickness, primer application, reflective glass beads, and traffic signage.',
      },
      {
        q: 'Do you handle car park, zebra crossing, and factory floor line marking?',
        a: 'Absolutely. Alongside highway and LGED road marking, we provide basement car park bay lines, hospital/school zebra crossings, directional arrows, rumble strips, and warehouse/factory safety walkway markings.',
      },
    ],
  },
  bn: {
    eyebrow: 'সাধারণ প্রশ্নোত্তর',
    title: 'থার্মোপ্লাস্টিক রোড মার্কিং — খরচ ও সেবা সম্পর্কে জিজ্ঞাসা',
    subtitle:
      'বাংলাদেশে রোড মার্কিং খরচ, স্থায়িত্ব, RHD/LGED মানদণ্ড এবং রাস্তায় দাগ দেওয়ার কাজ সম্পর্কে গুরুত্বপূর্ণ প্রশ্নের উত্তর।',
    items: [
      {
        q: 'বাংলাদেশে থার্মোপ্লাস্টিক রোড মার্কিং খরচ কত?',
        a: 'থার্মোপ্লাস্টিক রোড মার্কিংয়ের খরচ কাজের পরিমাণ (বর্গফুট বা রানিং ফিট), পুরুত্ব (সাধারণত ১.৫ মিমি থেকে ২.৫ মিমি), রাস্তার অবস্থা, গ্লাস-বিডসের মান এবং সাইটের অবস্থানের ওপর নির্ভর করে। সঠিক কোটেশনের জন্য 01710-400780 নম্বরে কল বা হোয়াটসঅ্যাপ করুন।',
      },
      {
        q: 'সাধারণ পেইন্টের চেয়ে থার্মোপ্লাস্টিক রোড মার্কিং ভালো কেন?',
        a: 'তাপ দিয়ে গলিয়ে প্রয়োগ করার কারণে থার্মোপ্লাস্টিক রাস্তার সাথে শক্তভাবে মিশে যায়, দ্রুত শুকিয়ে যায়, বর্ষা ও অতিরিক্ত রোদ সহনীয়, রাতে গ্লাস-বিডসের কারণে উজ্জ্বলভাবে জ্বলে এবং সাধারণ রোড পেইন্টের চেয়ে ৪–৬ গুণ বেশি দিন টেকে।',
      },
      {
        q: 'আপনারা কি ঢাকাসহ বাংলাদেশের সকল জেলায় কাজ করেন?',
        a: 'জি। পাবনা ও নওগাঁয় আমাদের অফিস এবং নিজস্ব রোড মার্কিং মেশিন ও হট-মেল্ট কেটল থাকায় আমরা বগুড়া, নওগাঁ, পাবনা, রাজশাহী, ঢাকা, গাজীপুরসহ বাংলাদেশের যেকোনো জেলায় রাস্তায় দাগ দেওয়ার কাজ ও ট্রাফিক সাইন স্থাপন করি।',
      },
      {
        q: 'আপনাদের কাজ কি RHD ও LGED মানদণ্ড অনুযায়ী হয়?',
        a: 'হ্যাঁ। আমাদের ব্যবহৃত থার্মোপ্লাস্টিক পাউডার, প্রাইমার, রিফ্লেক্টিভ গ্লাস-বিডস এবং লাইনের পুরুত্ব সড়ক ও জনপথ অধিদপ্তর (RHD) ও এলজিইডি (LGED)-এর স্পেসিফিকেশন অনুসরণ করে।',
      },
      {
        q: 'কার পার্কিং, জেব্রা ক্রসিং ও ফ্যাক্টরি ফ্লোর মার্কিং করা হয় কি?',
        a: 'অবশ্যই। হাইওয়ে ও আঞ্চলিক সড়কের পাশাপাশি আমরা বেজমেন্ট কার পার্কিং লাইন মার্কিং, স্কুল ও হাসপাতালের জেব্রা ক্রসিং, স্পিড ব্রেকার/রাম্বল স্ট্রিপ এবং ফ্যাক্টরি ও ওয়্যারহাউস সেফটি ফ্লোর মার্কিং করে থাকি।',
      },
    ],
  },
};

export function FAQSection() {
  const { lang } = useLanguage();
  const data = FAQ_DATA[lang];
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-slate-100">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal className="text-center mb-10 space-y-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-brand-600">
            <HelpCircle className="w-3.5 h-3.5" />
            {data.eyebrow}
          </span>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-asphalt-900 tracking-tight">
            {data.title}
          </h2>
          <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto">{data.subtitle}</p>
        </ScrollReveal>

        <div className="space-y-3">
          {data.items.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? 'border-brand-300 bg-brand-50/40 shadow-sm'
                    : 'border-slate-200 bg-slate-50/50 hover:bg-white'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
                >
                  <h3 className="text-sm sm:text-base font-bold text-asphalt-900 leading-snug">
                    {item.q}
                  </h3>
                  <ChevronDown
                    className={`w-5 h-5 text-brand-600 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-sm text-slate-700 leading-relaxed">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
