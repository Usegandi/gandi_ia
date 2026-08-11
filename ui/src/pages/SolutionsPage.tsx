import React from 'react';
import MarketingLayout from '../components/layout/MarketingLayout';
import PricingHero from '../components/solutions/SolutionsHero';
import SolutionsFeatures from '../components/solutions/SolutionsFeatures';

const SolutionsPage: React.FC = () => {
    return (
        <MarketingLayout
            title="Planes y Precios - GANDI"
            description="Elige el plan que mejor se adapte a tu flujo de trabajo freelance."
        >
            <PricingHero />
            <SolutionsFeatures />
        </MarketingLayout>
    );
};

export default SolutionsPage;
