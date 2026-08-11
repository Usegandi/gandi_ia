import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, Briefcase, ArrowRight } from "lucide-react";
import download from "../../../public/assets/icons/ItemsOpportunities/download-icon.png";
import trash from "../../../public/assets/icons/ItemsResults/trash-icon.png";
import contacto from "../../../public/assets/icons/ItemsOpportunities/contact-oportunities-icon.png"
import AppPage from "../../components/layout/AppPage";
import ListEmptyState from "../../components/common/ListEmptyState";
import PaginationBar from "../../components/common/PaginationBar";
import JobResultsFiltersBar from "../../components/jobResults/JobResultsFilters";
import OpportunityCard from "./components/OpportunityCard";
import { useJobResultsList } from "../../hooks/useJobResultsList";
import { revertOpportunity } from "../../services/jobResultService";
import { JobResult } from "../../types/jobResult";
import * as Accordion from "@radix-ui/react-accordion";


const OpportunitiesPage: React.FC = () => {
  const navigate = useNavigate();
  const [expandedNotes, setExpandedNotes] = useState<number[]>([]);
  const [submittingId, setSubmittingId] = useState<number | null>(null);

  const {
    items: opportunities,
    loading,
    error,
    configs,
    profiles,
    filters,
    page,
    setPage,
    totalCount,
    totalPages,
    hasActiveFilters,
    handleFiltersChange,
    handleFiltersReset,
    refetch,
  } = useJobResultsList({
    isOpportunity: true,
    errorMessage: "No se pudieron cargar las oportunidades.",
  });


  const toggleNotes = (id: number) => {
    setExpandedNotes((prev) =>
      prev.includes(id)
        ? prev.filter((noteId) => noteId !== id)
        : [...prev, id],
    );
  };

  const handleUnsave = async (id: number) => {
    try {
      setSubmittingId(id);
      await revertOpportunity(id);
      setExpandedNotes((prev) => prev.filter((noteId) => noteId !== id));
      if (opportunities.length === 1 && page > 1) setPage(page - 1);
      else refetch();
    } catch (err) {
      console.error("Error reverting opportunity:", err);
      alert("No se pudo quitar de oportunidades.");
    } finally {
      setSubmittingId(null);
    }
  };

  return (
    <AppPage
      animated
      maxWidth="msm"
      className="py-12"
      backTo="/jobs"
      backLabel="Volver"
      title={<>Tus Oportunidades</>}
      subtitle="Guarda tus prospectos en un único registro. Puedes descargarlos a un archivo o seleccionar el candidato con el que te interesa conectar en forma personalizada."
    >
      <JobResultsFiltersBar
        filters={filters}
        configs={configs}
        profiles={profiles}
        onChange={handleFiltersChange}
        onReset={handleFiltersReset}
      />

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
          <p className="text-slate-500 font-medium">Cargando tu pipeline...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 rounded-[2.5rem] p-8 text-center">
          <p className="text-red-700 font-bold">{error}</p>
        </div>
      ) : opportunities.length === 0 ? (
        <ListEmptyState
          icon={<Briefcase className="w-8 h-8" />}
          title={
            hasActiveFilters
              ? "Sin resultados para estos filtros"
              : "No hay oportunidades aún"
          }
          description={
            hasActiveFilters
              ? "Probá ajustar o limpiar los filtros para ver más oportunidades."
              : "Convertí tus matches de búsqueda en oportunidades para empezar a gestionar tus contactos."
          }
          action={
            hasActiveFilters
              ? {
                  label: "Limpiar filtros",
                  onClick: handleFiltersReset,
                  variant: "link",
                }
              : {
                  label: "Ver matches",
                  onClick: () => navigate("/jobs"),
                  icon: <ArrowRight className="w-4 h-4" />,
                }
          }
        />
      ) : (
        <Accordion.Root className="px-2" type="single" collapsible>
          <div className="flex justify-between border-b pb-4 px-4 border-gray-200">
            <div className="flex items-center gap-5">
              <input className="w-4 h-4" type="checkbox" />
              <span className="text-sm font-albert">Seleccionar todos</span>
            </div>
            <div className="flex gap-5">
              <button
                onClick={()=>navigate("/contact")}
                type="button"
                className="flex h-7 w-[124px] items-center justify-center gap-2 rounded-3xl border border-gray-300 text-sm font-albert transition-colors hover:border-[#00C5D0] hover:bg-[#EDFEFF]"
              >
                <img className="h-4 w-4" src={contacto} alt="" />
                <span>Conectar</span>
              </button>

              <button
                type="button"
                className="flex h-7 w-[182px] items-center justify-center gap-2 rounded-3xl border border-gray-300 text-sm font-albert transition-colors hover:border-[#00C5D0] hover:bg-[#EDFEFF]"
              >
                <img className="h-4 w-4" src={download} alt="" />
                <span>Descargar Archivo</span>
              </button>

              <button
                type="button"
                className="flex h-7 w-[109px] items-center justify-center gap-2 rounded-3xl border border-gray-300 text-sm font-albert transition-colors hover:border-[#00C5D0] hover:bg-[#EDFEFF]"
              >
                <img className="h-4 w-[13px]" src={trash} alt="" />
                <span>Eliminar</span>
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {opportunities.map((opp: JobResult) => (
              <OpportunityCard
                key={opp.id}
                opp={opp}
                submittingId={submittingId}
                notesOpen={expandedNotes.includes(opp.id)}
                onToggleNotes={() => toggleNotes(opp.id)}
                onUnsave={() => handleUnsave(opp.id)}
              />
            ))}
          </div>
        </Accordion.Root>
      )}

      {!loading && !error && (
        <PaginationBar
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          itemLabel="oportunidad"
          itemLabelPlural="oportunidades"
          onPageChange={setPage}
          className="mt-8 flex items-center justify-between bg-white border border-slate-100 px-6 py-4 rounded-[2rem] shadow-sm"
        />
      )}
    </AppPage>
  );
};

export default OpportunitiesPage;
