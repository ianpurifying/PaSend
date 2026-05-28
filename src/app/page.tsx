import { IdentityProvider } from "@/contexts/IdentityContext";
import Nav from "@/components/Nav";
import SmoothScroll from "@/components/landing/SmoothScroll";
import HeroSection from "@/components/landing/HeroSection";
import WalkthroughSection from "@/components/landing/WalkthroughSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import BentoGrid from "@/components/landing/BentoGrid";
import PricingSection from "@/components/landing/PricingSection";
import Testimonials from "@/components/landing/Testimonials";
import FinalCTA from "@/components/landing/FinalCTA";
import PremiumFooter from "@/components/landing/PremiumFooter";

export default function HomePage() {
  return (
    <IdentityProvider>
      <SmoothScroll>
        <div className="min-h-screen bg-[--color-bg] text-[--color-text-primary]">
          <Nav transparent />

          <main>
            <HeroSection />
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
    </IdentityProvider>
  );
}
