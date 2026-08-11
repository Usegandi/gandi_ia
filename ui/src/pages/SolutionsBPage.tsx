import React from "react";
import MarketingLayout from "../components/layout/MarketingLayout";
import MatchingActivo from "../components/solutionsB/SolutionsBFeatures";
import SolutionsBHero from "../components/solutionsB/SolutionsBHero";

const SolutionsBPage: React.FC = () => {
  return (
    <MarketingLayout
      title="Planes y Precios - GANDI"
      description="Elige el plan que mejor se adapte a tu flujo de trabajo freelance."
    >
      <SolutionsBHero />
      <MatchingActivo />
    </MarketingLayout>
  );
};

export default SolutionsBPage;
