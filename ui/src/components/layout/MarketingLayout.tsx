import React, { ReactNode } from "react";
import SEOLayout from "./SEOLayout";
import LandingNavbar from "../landing/revamp/LandingNavbar";
import LandingFooter from "../landing/revamp/LandingFooter";
import "../../styles/landing.css";

interface MarketingLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
}

/** Public marketing pages: SEO, navbar, main, footer. */
const MarketingLayout: React.FC<MarketingLayoutProps> = ({ title, description, children }) => (
  <SEOLayout title={title} description={description}>
    <div className="landing-container">
      <LandingNavbar />
      <main>{children}</main>
      <LandingFooter />
    </div>
  </SEOLayout>
);

export default MarketingLayout;
