import { useEffect, useState } from 'react';
import { HeroSection } from '../components/home/HeroSection';
import { TrustStats } from '../components/home/TrustStats';
import { WhyChooseUs } from '../components/home/WhyChooseUs';
import { FeaturedProjectsCarousel } from '../components/home/FeaturedProjectsCarousel';
import { ServicesGrid } from '../components/home/ServicesGrid';
import { EquipmentPreview } from '../components/home/EquipmentPreview';
import { TestimonialsSlider } from '../components/home/TestimonialsSlider';
import { CTABanner } from '../components/home/CTABanner';
import { SEOHead } from '../components/layout/SEOHead';
import { useSite } from '../context/SiteContext';
import { dataService } from '../lib/dataService';
import type { Project } from '../types';

export function HomePage() {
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
        title="Road Safety Solutions | Thermoplastic Road Marking & Traffic Signs Bangladesh"
        description="Trusted road marking contractor in Bangladesh working with LGED & RHD, delivering durable thermoplastic road markings and traffic safety solutions."
      />
      <HeroSection />
      <TrustStats />
      <WhyChooseUs />
      <FeaturedProjectsCarousel projects={featured} />
      <ServicesGrid />
      <EquipmentPreview />
      <TestimonialsSlider />
      <CTABanner />
    </>
  );
}
