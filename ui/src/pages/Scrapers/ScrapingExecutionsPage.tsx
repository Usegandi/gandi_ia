import React from "react";
import { useNavigate } from "react-router-dom";
import AppPage from "../../components/layout/AppPage";
import ScrapingExecutionsTable from "../../components/scrapers/ScrapingExecutionsTable";

const ScrapingExecutionsPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <AppPage
      title="Mis ejecuciones"
      subtitle="Historial de búsquedas ejecutadas. Los créditos reflejan los leads calificados guardados en cada ejecución."
      actions={
        <button
          type="button"
          className="bg-[#00C5D0] text-white rounded-full px-6 h-10 text-sm font-semibold hover:bg-[#00B0BB]"
          onClick={() => navigate("/scrapers")}
        >
          Nueva búsqueda
        </button>
      }
    >
      <ScrapingExecutionsTable autoRefresh />
    </AppPage>
  );
};

export default ScrapingExecutionsPage;
