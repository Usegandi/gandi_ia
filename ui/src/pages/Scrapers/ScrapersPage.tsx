import React, { useCallback } from "react"
import { User } from "lucide-react"
import AppPage from "../../components/layout/AppPage"
import ScraperSearchWorkspace from "../../components/scrapers/ScraperSearchWorkspace"

import { useNavigate } from "react-router-dom"
import { useProfiles } from "../../hooks/useProfiles"
import { isScraperConfigReady } from "../../utils/scraperConfig"
import { usePlatform } from "../../contexts/PlatformContext"
import { PLATFORM_FALLBACK } from "../../constants/platformDefaults"
import {
  SCRAPER_SESSION_STORAGE_KEY,
  ScraperConfigDraft,
} from "../../services/scraperService"

const readStoredSessionId = (): number | null => {
  const stored = sessionStorage.getItem(SCRAPER_SESSION_STORAGE_KEY)
  if (!stored) return null
  const parsed = Number(stored)
  return Number.isFinite(parsed) ? parsed : null
}

const ScrapersPage: React.FC = () => {
  const { profiles, loading: profilesLoading } = useProfiles()
  const { config: platform } = usePlatform()
  const navigate = useNavigate()
  const [executing] = React.useState(false)
  const [sessionId, setSessionId] = React.useState<number | null>(
    readStoredSessionId,
  )
  const [isComplete, setIsComplete] = React.useState(false)
  const [hasExecuted, setHasExecuted] = React.useState(false)
  const [progress, setProgress] = React.useState(0)
  const progressComplete = progress >= 100

  const defaults =
    platform.scraper_defaults ?? PLATFORM_FALLBACK.scraper_defaults
  const buildDefaultConfig = useCallback(
    (profileId?: number): ScraperConfigDraft => ({
      name: defaults.name,
      search_type: defaults.search_type,
      target_entity_type: "JOBS",
      location: "",
      industries: "",
      company_area: "",
      language: defaults.language,
      keywords: "",
      role: "",
      match_level: defaults.match_level,
      min_match_score: defaults.min_match_score,
      limit: defaults.limit,
      profile_id: profileId,
    }),
    [defaults],
  )
  const [localConfig, setLocalConfig] = React.useState<ScraperConfigDraft>(() =>
    buildDefaultConfig(),
  )

  React.useEffect(() => {
    if (profiles[0]?.id && !localConfig.profile_id) {
      setLocalConfig((prev) => ({ ...prev, profile_id: profiles[0].id }))
    }
  }, [profiles, localConfig.profile_id])

  const handleSessionReady = useCallback(
    (id: number, config: ScraperConfigDraft) => {
      sessionStorage.setItem(SCRAPER_SESSION_STORAGE_KEY, String(id))
      setSessionId(id)
      setLocalConfig((prev) => ({ ...prev, ...config }))
    },
    [],
  )

  const handleSessionClear = useCallback(() => {
    sessionStorage.removeItem(SCRAPER_SESSION_STORAGE_KEY)
    setSessionId(null)
    setIsComplete(false)
  }, [])

  const handleExecute = async () => {
    // Ignoramos las validaciones para testeo visual
    // Si querés mantenerlas, descomentá las condiciones
    // if (!localConfig.id) { ... }
    // if (!isScraperConfigReady(localConfig)) { ... }

    setHasExecuted(true) // activa la vista de progreso
    setProgress(0) // resetea la barra
  }

  React.useEffect(() => {
    if (!hasExecuted) return
    setProgress(0)
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 2
      })
    }, 60)
    return () => clearInterval(interval)
  }, [hasExecuted])

  const canExecute = profiles.length > 0 && isScraperConfigReady(localConfig)
  const needsRole = profiles.length === 0

  if (profilesLoading && profiles.length === 0) {
    return <AppPage loading />
  }

  const buildSearchSummary = (config: ScraperConfigDraft) => {
    const parts = [
      config.target_entity_type === "COMPANIES" ? "Empresas" : undefined,
      config.industries ? `en el sector ${config.industries}` : undefined,
      config.location ? `en ${config.location}` : undefined,
      config.role
        ? `para mi especialidad profesional de ${config.role}`
        : undefined,
    ].filter(Boolean)
    return parts.length > 0 ? parts.join(", ") : "Busco empresas pyme en Buenos Aires, Argentina, en el sector automotriz, para mi especialidad profesional de Diseñador UX/UI."
  }

  return (
    <AppPage
      maxWidth="msm"
      className="py-24"
      title={
        hasExecuted ? (
          <>
            <span className="text-[40px] ">Buscando</span>{" "}
            <span className="bg-dashboard-gradient bg-clip-text text-transparent text-[40px]">
              resultados ...
            </span>
          </>
        ) : (
          <>
            <span className="text-[40px]">Explora empresas</span>{" "}
            <span className="bg-dashboard-gradient bg-clip-text text-transparent">
              y descubre oportunidades
            </span>
          </>
        )
      }
      subtitle={
        hasExecuted ? (
          <span className="font-light text-lg">
            La exploración está en marcha, aguarda a que se carguen los datos
            para ver los resultados.
          </span>
        ) : (
          <span className="font-light text-lg">
            Organiza tu prospección de candidatos y oportunidades laborales.
            Indica el sector o industria, <br /> ubicación y lo que quieras
            buscar y <span className="font-medium">GANDI IA</span> hará el
            trabajo por tí.
          </span>
        )
      }
      overlay={
        needsRole ? (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
            <div
              className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center"
              role="dialog"
              aria-modal="true"
              aria-labelledby="create-role-title"
            >
              <div className="w-14 h-14 mx-auto rounded-full bg-[#EDFEFF] text-[#083287] flex items-center justify-center mb-4">
                <User className="w-7 h-7" />
              </div>
              <h2
                id="create-role-title"
                className="text-xl font-black text-slate-900"
              >
                Creá tu primer rol
              </h2>
              <p className="text-sm text-slate-500 mt-2 leading-relaxed">
                Antes de buscar oportunidades, cargá al menos un rol profesional
                con tus skills. Después vas a poder chatear con el asistente y
                ejecutar búsquedas.
              </p>
              <button
                type="button"
                onClick={() =>
                  navigate("/profiles", { state: { openForm: true } })
                }
                className="mt-6 inline-flex items-center justify-center w-full rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white hover:bg-[#083287] transition-colors"
              >
                Crear mi primer rol
              </button>
            </div>
          </div>
        ) : undefined
      }
    >
      {hasExecuted ? (
        <div className="flex flex-col gap-6">
          <div className="w-full h-3 rounded-full bg-slate-200 overflow-hidden my-8">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-[#00C5D0] to-purple-600 transition-all duration-150 ease-linear"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div>
            <p className="text-lg font-light">Tu búsqueda:</p>
            <div className="mt-4 bg-[#F5F5F5] border-[#D9D9D9] border rounded-[34px] px-6 py-5 min-h-[110px] flex items-center justify-between gap-4 shadow-[-2px_-2px_90px_90px_rgba(201,238,244,0.65)]">
              <p className="text-lg font-light">
                {buildSearchSummary(localConfig)}
              </p>
            </div>
          </div>

          <div className="flex justify-end mt-10">
            <button
              type="button"
              disabled={!progressComplete}
              onClick={() => navigate("/jobs")}
              className={`text-white text-sm font-semibold rounded-full w-[197px] h-[47px] transition-colors ${
                progressComplete
                  ? "bg-[#00C5D0] hover:bg-[#00B0BB] cursor-pointer"
                  : "bg-[#00C5D0]/40 cursor-not-allowed"
              }`}
            >
              VER RESULTADOS
            </button>
          </div>
        </div>
      ) : (
        <>
          <ScraperSearchWorkspace
            profiles={profiles}
            defaultConfig={buildDefaultConfig(profiles[0]?.id)}
            config={localConfig}
            onConfigChange={setLocalConfig}
            sessionId={sessionId}
            onSessionReady={handleSessionReady}
            onSessionClear={handleSessionClear}
            isComplete={isComplete}
            onCompleteChange={setIsComplete}
            interactionDisabled={needsRole}
          />

          <div className="flex items-center justify-between gap-4 mt-8">
            <div className="flex flex-col text-xs font-medium gap-1">
              <h3>Creado: 22/12/2026</h3>
              <p>Última ejecución: hoy</p>
            </div>
            <button
              className={`bg-brand-textSecondary text-white text-sm rounded-full w-[197px] h-[47px] flex items-center justify-center ${
                canExecute && !executing ? "hover:bg-brand-textSecondary" : ""
              }`}
              onClick={handleExecute}
              disabled={executing}
              title="Simular búsqueda"
            >
              {executing ? (
                <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-white" />
              ) : (
                "EJECUTAR"
              )}
            </button>
          </div>
        </>
      )}
    </AppPage>
  )
}

export default ScrapersPage
