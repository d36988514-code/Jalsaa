import { useCallback, useState } from 'react';
import { CustomerFeedbackSection } from './components/CustomerFeedbackSection';
import { FaqSection } from './components/FaqSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { PriceCalculator } from './components/PriceCalculator';
import { ReviewsSection } from './components/ReviewsSection';
import { ServicesSection } from './components/ServicesSection';
import { WhyChooseUsSection } from './components/WhyChooseUsSection';
import type { PropertySize, PropertyType } from './data/jalsaData';

export default function App() {
  const [propertySize, setPropertySize] = useState<PropertySize | null>(null);
  const [propertyType, setPropertyType] = useState<PropertyType | null>(null);

  const scrollToPricing = useCallback(() => {
    const el = document.getElementById('pricing');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#0A1D37] overflow-x-clip">
      <Header onBookClick={scrollToPricing} />

      <main>
        <HeroSection
          onBookClick={scrollToPricing}
          onQuoteClick={scrollToPricing}
        />

        <ServicesSection onCalculateClick={scrollToPricing} />

        <PriceCalculator
          propertySize={propertySize}
          propertyType={propertyType}
          onChangeSize={setPropertySize}
          onChangeType={setPropertyType}
        />

        <GallerySection />

        <WhyChooseUsSection />

        <CustomerFeedbackSection />

        <ReviewsSection />

        <FaqSection />

        <FinalCtaSection
          propertySize={propertySize}
          propertyType={propertyType}
          onBookClick={scrollToPricing}
        />
      </main>

      <Footer />

      <FloatingWhatsApp
        propertySize={propertySize}
        propertyType={propertyType}
      />
    </div>
  );
}
