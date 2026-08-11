import { Loader2, SearchSlash, Trash2 } from "lucide-react"
import { useNavigate } from "react-router-dom"
import { useState } from "react"
import * as Accordion from "@radix-ui/react-accordion"
import AppPage from "../../components/layout/AppPage"
import ConfirmDialog from "../../components/common/ConfirmDialog"
import ListEmptyState from "../../components/common/ListEmptyState"
import PaginationBar from "../../components/common/PaginationBar"
import JobResultAccordionItem from "../../components/jobResults/JobResultAccordionItem"
import { useJobResultsList } from "../../hooks/useJobResultsList"
import { useJobResultSelection } from "../../hooks/useJobResultSelection"
import star from "../../../public/assets/icons/ItemsDashboard/star.png"
import trash from "../../../public/assets/icons/ItemsResults/trash-icon.png"

const JobsPage: React.FC = () => {
  const navigate = useNavigate()
  const [showBulkDeleteDialog, setShowBulkDeleteDialog] = useState(false)

  const {
    items,
    loading,
    error,
    page,
    setPage,
    totalCount,
    totalPages,
    hasActiveFilters,
    handleFiltersReset: resetFilters,
    refetch,
  } = useJobResultsList({
    errorMessage: "No se pudieron cargar los resultados de búsqueda.",
  })

  const {
    selectedIds,
    bulkSubmitting,
    bulkSaveLabel,
    clearSelection,
    handleSelectAll,
    handleSelectOne,
    handleBulkSaveToggle,
    handleBulkDelete,
  } = useJobResultSelection(items)

  const handleFiltersReset = () => {
    resetFilters()
    clearSelection()
  }

  const onBulkDeleteConfirm = async () => {
    const deletingAllOnPage = selectedIds.length >= items.length
    await handleBulkDelete(() => {
      setShowBulkDeleteDialog(false)
      if (deletingAllOnPage && page > 1) setPage(page - 1)
      else refetch()
    })
  }

  return (
    <AppPage
      maxWidth="msm"
      className="py-12"
      backTo="/scrapers"
      backLabel="Volver"
      title="Resultados de la búsqueda"
      subtitle={
        <span className="text-lg font-light max-w-2xl mx-auto block">
          Prospectos encontrados según tus parámetros. Puedes consultar la
          información disponible del contacto y guardar los que más te interesen
          en tu propio registro de seguimiento.
        </span>
      }
      overlay={
        <ConfirmDialog
          open={showBulkDeleteDialog}
          variant="danger"
          title={`¿Eliminar ${selectedIds.length} resultado${selectedIds.length === 1 ? "" : "s"}?`}
          description="Los prospectos seleccionados se borrarán de forma permanente. Esta acción no se puede deshacer."
          confirmLabel="Sí, eliminar"
          cancelLabel="Cancelar"
          loading={bulkSubmitting}
          icon={<Trash2 className="w-6 h-6" />}
          onConfirm={onBulkDeleteConfirm}
          onCancel={() => !bulkSubmitting && setShowBulkDeleteDialog(false)}
        />
      }
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4">
          <Loader2 className="w-10 h-10 text-brand-primary animate-spin" />
          <p className="text-slate-500 font-medium">Cargando matches...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-100 rounded-xl p-6 text-center">
          <p className="text-red-700 font-medium">{error}</p>
        </div>
      ) : items.length === 0 ? (
        <ListEmptyState
          icon={<SearchSlash className="w-8 h-8" />}
          title={
            hasActiveFilters
              ? "Sin resultados para estos filtros"
              : "Todavía no hay matches"
          }
          description={
            hasActiveFilters
              ? "Probá ajustar o limpiar los filtros para ver más prospectos."
              : "Asegurate de tener roles profesionales configurados y ejecutá los scrapers para ver resultados acá."
          }
          action={
            hasActiveFilters
              ? {
                  label: "Limpiar filtros",
                  onClick: handleFiltersReset,
                  variant: "link",
                }
              : { label: "Ir a buscar", onClick: () => navigate("/scrapers") }
          }
        />
      ) : (
        <Accordion.Root
          className="px-2"
          type="single"
          collapsible
        >
          <div className="flex justify-between border-b pb-4 px-4 mb-4 border-gray-200">
            <div className="flex items-center gap-5">
              <input
                className="w-4 h-4 cursor-pointer"
                type="checkbox"
                checked={
                  items.length > 0 && selectedIds.length === items.length
                }
                onChange={(e) => handleSelectAll(e.target.checked)}
              />
              <span className="text-sm">Seleccionar todos</span>
            </div>
            <div className="flex gap-5">
              <button
                onClick={() => handleBulkSaveToggle(refetch)}
                disabled={selectedIds.length === 0 || bulkSubmitting}
                className={`flex rounded-3xl min-w-[109px] h-7 px-3 gap-2 border-gray-300  justify-center items-center transition-all border border-transparent ${
                  selectedIds.length > 0 && !bulkSubmitting
                    ? "hover:bg-[#EDFEFF] hover:border-[#00C5D0] cursor-pointer"
                    : "opacity-40 cursor-not-allowed"
                }`}
              >
                <img
                  className="h-4 w-4"
                  src={star}
                  alt=""
                />
                <p className="text-sm font-albert whitespace-nowrap">
                  {bulkSubmitting ? "Procesando..." : bulkSaveLabel}
                </p>
              </button>
              <button
                onClick={() => setShowBulkDeleteDialog(true)}
                disabled={selectedIds.length === 0 || bulkSubmitting}
                className={`flex rounded-3xl w-[109px] h-7 gap-2 border-gray-300  justify-center items-center transition-all border border-transparent ${
                  selectedIds.length > 0 && !bulkSubmitting
                    ? "hover:bg-[#EDFEFF] hover:border-[#00C5D0] cursor-pointer"
                    : "opacity-40 cursor-not-allowed"
                }`}
              >
                <img
                  className="w-[13px] h-4"
                  src={trash}
                  alt="Eliminar"
                />
                <p className="text-sm font-albert">Eliminar</p>
              </button>
            </div>
          </div>
          {items.map((prospecto) => (
            <JobResultAccordionItem
              key={prospecto.id}
              item={prospecto}
              selected={selectedIds.includes(prospecto.id)}
              onSelect={(checked) => handleSelectOne(prospecto.id, checked)}
            />
          ))}
        </Accordion.Root>
      )}

      {!loading && !error && (
        <PaginationBar
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          itemLabel="resultado"
          itemLabelPlural="resultados"
          onPageChange={setPage}
        />
      )}
    </AppPage>
  )
}

export default JobsPage
