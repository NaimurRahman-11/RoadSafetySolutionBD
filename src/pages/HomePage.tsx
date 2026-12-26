import { useEffect, useState } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { TrustStats } from '../components/home/TrustStats';
import { WhyChooseUs } from '../components/home/WhyChooseUs';
import { FeaturedProjectsCarousel } from '../components/home/FeaturedProjectsCarousel';
import { ServicesGrid } from '../components/home/ServicesGrid';
import { EquipmentPreview } from '../components/home/EquipmentPreview';
import { TestimonialsSlider } from '../components/home/TestimonialsSlider';
import { FAQSection } from '../components/home/FAQSection';
import { CTABanner } from '../components/home/CTABanner';
import { SEOHead } from '../components/layout/SEOHead';
import { useLanguage } from '../context/LanguageContext';
import { useSite } from '../context/SiteContext';
import { dataService } from '../lib/dataService';
import type { Project } from '../types';

export function HomePage() {
  const { lang } = useLanguage();
  const { settings, dataVersion } = useSite();
  const [featured, setFeatured] = useState<Project[]>([]);

  useEffect(() => {
    let active = true;
    dataService.listProjects({ bookmarkedOnly: true }).then((items) => {
      if (active) setFeatured(items.slice(0, settings.featuredLimit || 6));
    });
    return () => {
      active = false;
    };
  }, [settings.featuredLimit, dataVersion]);

  return (
    <>
      <SEOHead
        title={
          lang === 'bn'
            ? 'রোড মার্কিং বাংলাদেশ | থার্মোপ্লাস্টিক রোড মার্কিং ঠিকাদার — রোড সেফটি সলিউশনস'
            : 'Road Marking BD | Thermoplastic Road Marking Bangladesh — Road Safety Solutions'
        }
        description={
          lang === 'bn'
            ? 'বাংলাদেশজুড়ে থার্মোপ্লাস্টিক রোড মার্কিং, রাস্তায় দাগ দেওয়ার কাজ, জেব্রা ক্রসিং, পার্কিং লাইন মার্কিং ও ট্রাফিক সাইন সরবরাহ ও স্থাপনের বিশ্বস্ত ঠিকাদার।'
            : 'Leading Road Marking BD contractor delivering reflective Thermoplastic Road Marking, traffic sign supply, zebra crossings, car park & factory floor marking across Bangladesh for RHD & LGED.'
        }
      />
      <HeroSection />
      <TrustStats />
      <WhyChooseUs />
      <FeaturedProjectsCarousel projects={featured} />
      <ServicesGrid />
      <EquipmentPreview />
      <TestimonialsSlider />
      <FAQSection />
      <CTABanner />
    </>
  );
}
