import React from "react";
import { useNavigate } from "react-router-dom";
import { History } from "lucide-react";
import ListEmptyState from "../common/ListEmptyState";
import { useScrapingJobs } from "../../hooks/useScrapingJobs";
import { ScrapingJob } from "../../services/scraperService";

interface ScrapingExecutionsTableProps {
  configId?: number;
  autoRefresh?: boolean;
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Pendiente",
  RUNNING: "En curso",
  COMPLETED: "Completada",
  FAILED: "Error",
};

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-slate-100 text-slate-600 border-slate-200",
  RUNNING: "bg-blue-50 text-blue-700 border-blue-200",
  COMPLETED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  FAILED: "bg-red-50 text-red-700 border-red-200",
};

const ACTIVE_STATUSES = new Set(["PENDING", "RUNNING"]);

const formatDate = (value: string | null) => {
  if (!value) return "—";
  return new Date(value).toLocaleString("es-AR", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const ScrapingExecutionsTable: React.FC<ScrapingExecutionsTableProps> = ({
  configId,
  autoRefresh = true,
}) => {
  const navigate = useNavigate();
  const { jobs, loading, error } = useScrapingJobs(configId, {
    autoRefresh,
    pollIntervalMs: 5000,
  });

  const hasActiveJobs = jobs.some((job) => ACTIVE_STATUSES.has(job.status));

  if (loading && jobs.length === 0) {
    return (
      <div className="flex justify-center py-16">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#00C5D0]" />
      </div>
    );
  }

  if (error) {
    return <p className="text-sm text-red-600 py-4">{error}</p>;
  }

  if (jobs.length === 0) {
    return (
      <ListEmptyState
        icon={<History className="w-8 h-8" />}
        title="Todavía no ejecutaste ninguna búsqueda"
        description="Cuando ejecutes una búsqueda desde el asistente, el historial de ejecuciones aparecerá acá."
        action={{
          label: "Nueva búsqueda",
          onClick: () => navigate("/scrapers"),
        }}
      />
    );
  }

  return (
    <div className="space-y-3">
      {autoRefresh && (
        <div className="flex items-center justify-end gap-2 text-xs text-slate-400">
          {hasActiveJobs && (
            <span className="w-1.5 h-1.5 rounded-full bg-[#00C5D0] animate-pulse" />
          )}
          <span>Se actualiza automáticamente</span>
        </div>
      )}

      <div className="rounded-2xl border border-slate-100 bg-white shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="px-4 py-3 font-semibold">Fecha</th>
                <th className="px-4 py-3 font-semibold">Búsqueda</th>
                <th className="px-4 py-3 font-semibold">Rol</th>
                <th className="px-4 py-3 font-semibold">Estado</th>
                <th className="px-4 py-3 font-semibold text-right">Resultados</th>
                <th className="px-4 py-3 font-semibold text-right">Créditos</th>
                <th className="px-4 py-3 font-semibold text-right">Peticiones</th>
                <th className="px-4 py-3 font-semibold text-right">IA</th>
                <th className="px-4 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {jobs.map((job: ScrapingJob) => (
                <tr
                  key={job.id}
                  className="border-b border-slate-50 hover:bg-slate-50/60 transition-colors"
                  title={job.status === "FAILED" && job.error_message ? job.error_message : undefined}
                >
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">
                    {formatDate(job.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{job.config_name || "Búsqueda"}</div>
                    <div className="text-xs text-slate-400 truncate max-w-[240px]">
                      {job.optimized_queries && job.optimized_queries.length > 1
                        ? `${job.optimized_queries.length} queries`
                        : job.optimized_query || job.keywords || "—"}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{job.role || job.profile_title || "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
                        STATUS_STYLES[job.status] || STATUS_STYLES.PENDING
                      }`}
                    >
                      {ACTIVE_STATUSES.has(job.status) && (
                        <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                      )}
                      {STATUS_LABELS[job.status] || job.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-right tabular-nums">
                    {job.results_count ?? 0}
                  </td>
                  <td className="px-4 py-3 text-slate-800 font-medium text-right tabular-nums">
                    {job.credits_spent ?? 0}
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-right tabular-nums">
                    {job.requests_needed ?? 0}
                  </td>
                  <td className="px-4 py-3 text-slate-600 text-right tabular-nums">
                    {job.ai_calls_made ?? 0}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end items-center gap-3">
                      {job.credits_spent > 0 && (
                        <button
                          type="button"
                          onClick={() => navigate(`/jobs?configId=${job.config}`)}
                          className="bg-[#EDFEFF] hover:bg-[#D5F9FB] text-[#008A94] border border-[#BCEFF2] hover:border-[#00C5D0] px-2.5 py-1 rounded-full font-bold text-xs transition whitespace-nowrap"
                        >
                          Ver resultados ({job.credits_spent})
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => navigate(`/scrapers/jobs/${job.id}`)}
                        className="text-[#00C5D0] hover:text-[#00B0BB] font-semibold text-xs whitespace-nowrap"
                      >
                        Ver detalle
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ScrapingExecutionsTable;
