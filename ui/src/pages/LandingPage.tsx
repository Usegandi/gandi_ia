
import React from 'react';
import MarketingLayout from '../components/layout/MarketingLayout';
import LandingHero from '../components/landing/revamp/LandingHero';
import LandingFeatures from '../components/landing/revamp/LandingFeatures';
import LandingPredictiveTech from '../components/landing/revamp/LandingPredictiveTech';
import LandingOS from '../components/landing/revamp/LandingOS';
import LandingSearch from '../components/landing/revamp/LandingSearch';
import LandingSteps from '../components/landing/revamp/LandingSteps';
import LandingFunnel from '../components/landing/revamp/LandingFunnel';

const LandingPage: React.FC = () => {
    return (
        <MarketingLayout
            title="GANDI - Tu asistente de IA para la autonomía freelance"
            description="La herramienta imprescindible para el profesional moderno. Automatiza tu flujo de trabajo y encuentra tu próximo cliente con IA."
        >
            <LandingHero />
            <LandingFeatures />
            <LandingFunnel />
            <LandingPredictiveTech />
            <LandingOS />
            <LandingSearch />
            <LandingSteps />
        </MarketingLayout>
    );
};

export default LandingPage;
