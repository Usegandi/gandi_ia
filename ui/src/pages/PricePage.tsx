import React from "react";
import MarketingLayout from "../components/layout/MarketingLayout";
import GalleryBanner from "../components/price/PriceHero";
import Gandigrowth from "../components/price/Items";
import PricingTable from "../components/price/PricingTable";

const PricePage: React.FC = () => {
  return (
    <MarketingLayout
      title="Planes y Precios - GANDI"
      description="Elige el plan que mejor se adapte a tu flujo de trabajo freelance."
    >
      <GalleryBanner />
      <Gandigrowth />
      <PricingTable />
    </MarketingLayout>
  );
};

export default PricePage;
