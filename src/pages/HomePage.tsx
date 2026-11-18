import { useNavigate } from "react-router-dom";
import { Hero } from "../components/Hero";
import { SectorMarquee } from "../components/SectorMarquee";
import { ProblemSolution } from "../components/ProblemSolution";
import { FlowSection } from "../components/FlowSection";
import { PricingSection } from "../components/PricingSection";
import { TestimonialsSection } from "../components/TestimonialsSection";
import { FaqAccordion } from "../components/FaqAccordion";
import { CtaBand } from "../components/CtaBand";

export default function HomePage({ onNavigate }: { onNavigate: (href: string) => void }) {
  const navigate = useNavigate();

  return (
    <>
      <Hero onNavigate={onNavigate} />
      <SectorMarquee />
      <ProblemSolution />
      <FlowSection />
      <PricingSection onSelectOffer={(id) => navigate(`/commencer?offre=${id}`)} />
      <TestimonialsSection />
      <FaqAccordion />
      <CtaBand onStart={() => navigate("/commencer")} />
    </>
  );
}
