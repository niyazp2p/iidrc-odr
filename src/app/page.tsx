
import { FaqSection } from "@/components/sections/FaqSection";
import { HeroSection } from "@/components/sections/HeroSection";
import { PlatformSection } from "@/components/sections/PlatformSection";
import { ProcessSection } from "@/components/sections/ProcessSection";
import { SolutionsSection } from "@/components/sections/SolutionsSection";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-iidrc-ivory text-iidrc-navy">
      <HeroSection />
      <SolutionsSection/>
      <ProcessSection/>
      <PlatformSection/>
      <FaqSection/>
 
    </main>
  );
}