import { AiSection } from "../components/home/AiSection";
import { Approach } from "../components/home/Approach";
import { CtaBand } from "../components/home/CtaBand";
import { DoctorsPreview } from "../components/home/DoctorsPreview";
import { FaqSection } from "../components/home/FaqSection";
import { Hero } from "../components/home/Hero";
import { HoursLocation } from "../components/home/HoursLocation";
import { ServicesPreview } from "../components/home/ServicesPreview";
import { Testimonials } from "../components/home/Testimonials";
import { TrustStrip } from "../components/home/TrustStrip";

export function Home() {
  return (
    <>
      <Hero />
      <TrustStrip />
      <Approach />
      <ServicesPreview />
      <DoctorsPreview />
      <AiSection />
      <HoursLocation />
      <Testimonials />
      <FaqSection />
      <CtaBand />
    </>
  );
}
