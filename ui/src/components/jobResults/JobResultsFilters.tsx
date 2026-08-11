import { useState } from "react"
import { Search, X } from "lucide-react"
import type { ReactNode, FC } from "react"
import filterIcon from "../../../public/assets/icons/ItemsOpportunities/filters-icon.png"
import FilterSelect from "./FilterSelect"
import {
  JobResultsFilters,
  SavedStatusFilter,
  SAVED_STATUS_OPTIONS,
  countActiveFilters,
} from "../../lib/jobResultsFilters"

interface ScraperConfig {
  id: number
  name?: string
  keywords?: string
  is_archived?: boolean
  results_count?: number
}

interface Profile {
  id: number
  title: string
}

interface JobResultsFiltersProps {
  filters: JobResultsFilters
  configs: ScraperConfig[]
  profiles: Profile[]
  onChange: (filters: JobResultsFilters) => void
  onReset: () => void
  showConfigFilter?: boolean
  showSavedFilter?: boolean
}

const ORDERING_OPTIONS = [
  { value: "-match_score", label: "Mayor match primero" },
  { value: "match_score", label: "Menor match primero" },
  { value: "-created_at", label: "Más recientes" },
  { value: "created_at", label: "Más antiguos" },
]

const MIN_MATCH_OPTIONS = [
  { value: "", label: "Cualquier match" },
  { value: "70", label: "70% o más" },
  { value: "80", label: "80% o más" },
  { value: "90", label: "90% o más" },
]

const JobResultsFiltersBar: FC<JobResultsFiltersProps> = ({
  filters,
  configs,
  profiles,
  onChange,
  onReset,
  showConfigFilter = true,
  showSavedFilter = false,
}) => {
  const [expanded, setExpanded] = useState(false)
  const activeCount = countActiveFilters(filters)

  const update = (patch: Partial<JobResultsFilters>) => {
    onChange({ ...filters, ...patch })
  }

  const configOptions = [
    { value: "", label: "Todas las búsquedas" },
    ...configs.map((config) => {
      const base = config.name || `Búsqueda #${config.id}`
      const keywords = config.keywords ? ` (${config.keywords})` : ""
      const archived = config.is_archived ? " · archivada" : ""
      const count =
        config.results_count != null
          ? ` · ${config.results_count} resultados`
          : ""
      return {
        value: config.id.toString(),
        label: `${base}${keywords}${archived}${count}`,
      }
    }),
  ]

  const profileOptions = [
    { value: "", label: "Todos los perfiles" },
    ...profiles.map((profile) => ({
      value: profile.id.toString(),
      label: profile.title,
    })),
  ]

  const totalFilters =
    3 + (showConfigFilter ? 1 : 0) + (showSavedFilter ? 1 : 0)

  const gridColsClass =
    totalFilters === 5
      ? "lg:grid-cols-3 xl:grid-cols-5"
      : totalFilters === 4
        ? "lg:grid-cols-2 xl:grid-cols-4"
        : "lg:grid-cols-3"

  return (
    <div className="flex flex-col gap-4 mb-6">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-2 text-slate-600 cursor-pointer select-none bg-transparent border-none p-0"
        >
          <img
            className="w-6 h-5 object-scale-down"
            src={filterIcon}
            alt=""
          />
          <span className="text-xs font-bold">FILTROS ({expanded ? '-' : '+'})</span>
          {activeCount > 0 && (
            <span className="text-xs font-bold bg-brand-primary/10 text-brand-primary px-2 py-0.5 rounded-full">
              {activeCount} activo{activeCount === 1 ? "" : "s"}
            </span>
          )}
        </button>
        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-red-600 transition"
          >
            <X className="w-3.5 h-3.5" />
            Limpiar filtros
          </button>
        )}
      </div>
      {expanded && (
        <>
      <div className="relative">
        <Search className="absolute left-4 top-3.5 w-4 h-4 text-slate-400" />
        <input
          type="search"
          placeholder="Buscar por título, empresa, ubicación o descripción..."
          value={filters.search}
          onChange={(e) => update({ search: e.target.value })}
          className="w-full text-sm bg-[#FBF9F9] rounded-full pl-11 pr-4 py-3 placeholder:text-black outline-none shadow-custom"
        />
      </div>

      <div
        className={`mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-visible ${gridColsClass}`}
      >
        {showConfigFilter && (
          <FilterField label="Búsqueda">
            <FilterSelect
              value={filters.configId}
              options={configOptions}
              placeholder="Todas las búsquedas"
              onChange={(configId) => update({ configId })}
              panelWidth={180}
            />
          </FilterField>
        )}

        <FilterField label="Rol profesional">
          <FilterSelect
            value={filters.profileId}
            options={profileOptions}
            placeholder="Todos los Roles"
            onChange={(profileId) => update({ profileId })}
          />
        </FilterField>

        <FilterField label="Datos de contacto">
          <FilterSelect
            value={filters.minMatch}
            options={MIN_MATCH_OPTIONS}
            placeholder="Cualquier match"
            onChange={(minMatch) => update({ minMatch })}
          />
        </FilterField>

        <FilterField label="Ordenar por">
          <FilterSelect
            value={filters.ordering}
            options={ORDERING_OPTIONS}
            placeholder="Mayor match primero"
            onChange={(ordering) => update({ ordering })}
          />
        </FilterField>

        {showSavedFilter && (
          <FilterField label="Estado">
            <FilterSelect
              value={filters.savedStatus}
              options={SAVED_STATUS_OPTIONS}
              placeholder="Todos"
              onChange={(savedStatus) =>
                update({ savedStatus: savedStatus as SavedStatusFilter })
              }
            />
          </FilterField>
        )}
      </div>
      </>
      )}
    </div>
  )
}

const FilterField: FC<{ label: string; children: ReactNode }> = ({
  label,
  children,
}) => (
  <div className="flex flex-col gap-1.5 overflow-visible">
    <span className="text-sm">{label}</span>
    {children}
  </div>
)

export default JobResultsFiltersBar
