import { useMemo, useState } from "react";
import { JobResult } from "../types/jobResult";
import {
  bulkDeleteJobResults,
  convertManyToOpportunity,
  revertManyOpportunities,
} from "../services/jobResultService";

export function useJobResultSelection(items: JobResult[]) {
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [bulkSubmitting, setBulkSubmitting] = useState(false);

  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.includes(item.id)),
    [items, selectedIds]
  );
  const allSelectedSaved =
    selectedItems.length > 0 && selectedItems.every((item) => item.is_opportunity);
  const bulkSaveLabel = allSelectedSaved ? "No guardar" : "Guardar";

  const clearSelection = () => setSelectedIds([]);

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? items.map((item) => item.id) : []);
  };

  const handleSelectOne = (id: number, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? [...prev, id] : prev.filter((itemId) => itemId !== id)
    );
  };

  const handleBulkSave = async (onSuccess: () => void) => {
    const ids = selectedIds.filter((id) => !items.find((item) => item.id === id)?.is_opportunity);
    if (ids.length === 0) return;
    setBulkSubmitting(true);
    try {
      await convertManyToOpportunity(ids);
      clearSelection();
      onSuccess();
    } catch (err) {
      console.error("Error saving selected prospects:", err);
      alert("Ocurrió un error al guardar algunos prospectos.");
    } finally {
      setBulkSubmitting(false);
    }
  };

  const handleBulkUnsave = async (onSuccess: () => void) => {
    const ids = selectedIds.filter((id) => items.find((item) => item.id === id)?.is_opportunity);
    if (ids.length === 0) return;
    setBulkSubmitting(true);
    try {
      await revertManyOpportunities(ids);
      clearSelection();
      onSuccess();
    } catch (err) {
      console.error("Error reverting opportunities:", err);
      alert("No se pudo quitar de oportunidades.");
    } finally {
      setBulkSubmitting(false);
    }
  };

  const handleBulkSaveToggle = (onSuccess: () => void) => {
    if (allSelectedSaved) return handleBulkUnsave(onSuccess);
    return handleBulkSave(onSuccess);
  };

  const handleBulkDelete = async (onSuccess: () => void) => {
    if (selectedIds.length === 0) return;
    setBulkSubmitting(true);
    try {
      await bulkDeleteJobResults(selectedIds);
      clearSelection();
      onSuccess();
    } catch (err) {
      console.error("Error deleting selected prospects:", err);
      alert("Error al eliminar los prospectos seleccionados.");
    } finally {
      setBulkSubmitting(false);
    }
  };

  return {
    selectedIds,
    bulkSubmitting,
    bulkSaveLabel,
    allSelectedSaved,
    clearSelection,
    handleSelectAll,
    handleSelectOne,
    handleBulkSaveToggle,
    handleBulkDelete,
  };
}
