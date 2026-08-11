import React from "react";
import MarketingLayout from "../components/layout/MarketingLayout";
import SolutionsCHero from "../components/solutionsc/SolutionsCHero";
import MarketingPersonal from "../components/solutionsc/Marketing";

const SolutionsCPage: React.FC = () => {
  return (
    <MarketingLayout
      title="Planes y Precios - GANDI"
      description="Elige el plan que mejor se adapte a tu flujo de trabajo freelance."
    >
      <SolutionsCHero />
      <MarketingPersonal />
    </MarketingLayout>
  );
};

export default SolutionsCPage;
