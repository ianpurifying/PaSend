import Nav from "@/components/Nav";
import SmoothScroll from "@/components/landing/SmoothScroll";
import HeroSection from "@/components/landing/HeroSection";
import ThreeShowcase from "@/components/landing/ThreeShowcase";
import WalkthroughSection from "@/components/landing/WalkthroughSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import BentoGrid from "@/components/landing/BentoGrid";
import PricingSection from "@/components/landing/PricingSection";
import Testimonials from "@/components/landing/Testimonials";
import FinalCTA from "@/components/landing/FinalCTA";
import PremiumFooter from "@/components/landing/PremiumFooter";

export default function HomePage() {
  return (
    <SmoothScroll>
      <div className="min-h-screen bg-[#0A0A0A] text-white selection:bg-[#34C759]/30">
        <div className="absolute top-0 left-0 w-full z-50">
          <Nav showDashboardLink theme="dark" />
        </div>

        <main>
          <HeroSection />
          <ThreeShowcase />
          <WalkthroughSection />
          <FeaturesSection />
          <BentoGrid />
          <PricingSection />
          <Testimonials />
          <FinalCTA />
        </main>

        <PremiumFooter />
      </div>
    </SmoothScroll>
  );
}
