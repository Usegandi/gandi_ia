import React from "react";
import { Link } from "react-router-dom";
import MarketingLayout from "../components/layout/MarketingLayout";

const NotFound: React.FC = () => {
  return (
    <MarketingLayout
      title="Página no encontrada - GANDI"
      description="La página que buscás no existe o fue movida."
    >
      <div className="flex items-center justify-center py-20 px-4 min-h-[60vh] bg-slate-50">
        <div className="text-center max-w-md mx-auto">
          <h1 className="text-9xl font-extrabold text-brand-primary opacity-20">404</h1>
          <div className="relative -mt-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Página no encontrada</h2>
            <p className="text-slate-600 mb-8 leading-relaxed">
              Lo sentimos, la página que buscas no existe o ha sido movida.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center px-8 py-3.5 border border-transparent text-base font-semibold rounded-xl text-white bg-brand-primary hover:bg-opacity-90 transition-all duration-200 shadow-lg shadow-brand-primary/20"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </div>
    </MarketingLayout>
  );
};

export default NotFound;
