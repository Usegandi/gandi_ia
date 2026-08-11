import { useState, useCallback } from "react"
import { useAuth } from "../../contexts/AuthContext"
import { usePlatform } from "../../contexts/PlatformContext"
import { ScraperConfigDraft } from "../../services/scraperService"
import { useSearchSession } from "../../hooks/useSearchSession"
import { ChatMessageContent } from "./ChatMessageContent"
import ConfirmDialog from "../common/ConfirmDialog"
import ScraperFilters from "./ScraperFilters"
import { RotateCcw } from "lucide-react"
import gandiIa from "../../../public/assets/icons/gandi-ia.png"
import pila from "../../../public/assets/icons/pila-icon.png"
import pilaConsumption from "../../../public/assets/icons/pila-consumption-icon.png"
interface ScraperSearchWorkspaceProps {
  profiles: { id: number, title?: string }[]
  defaultConfig: ScraperConfigDraft
  config: ScraperConfigDraft
  onConfigChange: (config: ScraperConfigDraft) => void
  sessionId: number | null
  onSessionReady: (sessionId: number, config: ScraperConfigDraft) => void
  onSessionClear: () => void
  isComplete: boolean
  onCompleteChange: (value: boolean) => void
  interactionDisabled?: boolean
}

const MOCK_MODE = false;

const ScraperSearchWorkspace: React.FC<ScraperSearchWorkspaceProps> = ({
  profiles,
  defaultConfig,
  config,
  onConfigChange,
  sessionId,
  onSessionReady,
  onSessionClear,
  onCompleteChange,
  interactionDisabled = false,
}) => {
  const { user } = useAuth()
  const { text } = usePlatform()
  const hasCredits = user ? user.credits > 0 : false
  const [mockMessages, setMockMessages] = useState<
    { role: string; content: string }[]
  >([]);
  const [mockStep, setMockStep] = useState(0);
  const [isAssistantResponding, setIsAssistantResponding] = useState(false);

  const {
    messages,
    input,
    setInput,
    loading,
    initializing,
    initError,
    resetting,
    showNewSessionDialog,
    setShowNewSessionDialog,
    messagesContainerRef,
    handleSend: originalHandleSend,
    handleNewSession,
    persistConfig,
  } = useSearchSession({
    sessionId,
    config,
    profiles,
    defaultConfig,
    sessionResetError: text("scrapers", "session_reset_error"),
    hasCredits,
    interactionDisabled,
    onSessionReady,
    onSessionClear,
    onConfigChange,
    onCompleteChange,
  })

const activeProfile = profiles.find(p => p.id === config.profile_id);
const activeRoleLabel = activeProfile?.title || "(Rol Activo)";

   const userMsg1 =
    "Busco empresas pyme en Buenos Aires, Argentina, en el sector automotriz, para mi especialidad profesional de Diseñador UX/UI.";
  const userMsg2 = "repuestos, autopartes, concesionarias";
  const assistantMsg1 =
    "Entendido, tu búsqueda de empresas pyme en Buenos Aires, Argentina, en el sector automotriz comenzará en breve. Puedes agregar palabras clave para mejorar los resultados (por ejemplo: repuestos, autopartes, concesionarias…)";
  const assistantMsg2 =
    "Se agregaron las palabras clave: repuestos, autopartes, concesionarias. ¿Tienes alguna otra indicación?";

  // Simula la respuesta del asistente con un delay
  const simulateAssistant = useCallback((step: number) => {
    setIsAssistantResponding(true);
    const content = step === 1 ? assistantMsg1 : assistantMsg2;
    setTimeout(() => {
      setMockMessages(prev => [...prev, { role: "assistant", content }]);
      setIsAssistantResponding(false);
    }, 1000);
  }, []);

  // Handler de envío mockeado
  const handleSend = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = input.trim();
      if (!trimmed) return;

      if (MOCK_MODE) {
        if (mockStep === 0) {
          // Primer mensaje del usuario
          setMockMessages(prev => [...prev, { role: "user", content: userMsg1 }]);
          setInput("");
          setMockStep(1);
          simulateAssistant(1);
        } else if (mockStep === 1) {
          // Segundo mensaje del usuario
          setMockMessages(prev => [...prev, { role: "user", content: userMsg2 }]);
          setInput("");
          setMockStep(2);
          simulateAssistant(2);
        } else {
          // Si se sigue escribiendo después del paso 2, mostramos el texto real (o podés ignorarlo)
          setMockMessages(prev => [...prev, { role: "user", content: trimmed }]);
          setInput("");
        }
      } else {
        originalHandleSend(e);
      }
    },
    [input, mockStep, originalHandleSend, simulateAssistant]
  );

  // Resetear mock al crear nueva sesión
  const handleNewSessionMocked = useCallback(() => {
    if (MOCK_MODE) {
      setMockMessages([]);
      setMockStep(0);
      setIsAssistantResponding(false);
      handleNewSession(); // limpia también el backend si corresponde
    } else {
      handleNewSession();
    }
  }, [MOCK_MODE, handleNewSession]);

  // 5. Placeholder dinámico
  const placeholderText =
    mockStep === 0
      ? `¿Qué buscas? (Empresas, Personas, Proyectos, Empleos) en (Ciudad, País), en el sector (Industria), para mi especialidad profesional de ${activeRoleLabel}`
      : "Busco...";

  // 6. Mensajes a renderizar (mock o reales)
  const displayedMessages = MOCK_MODE ? mockMessages : messages;


  if (initError) {
    return (
      <div className="flex items-center justify-center h-[600px] bg-white rounded-3xl border border-red-100 shadow-xl px-8 text-center">
        <p className="text-sm text-red-700">{initError}</p>
      </div>
    )
  }

  const SOURCE_OPTIONS = [
    { value: "WEB", label: "Google" },
    { value: "LINKEDIN_COMPANIES", label: "Linkedin Empresas" },
    { value: "LINKEDIN_POSTS", label: "Linkedin Empleos" },
    { value: "WEB_GENERAL", label: "Web General" },
  ]

  return (
    <>
      <div className="w-full">
        <div className="flex justify-end gap-2 mb-4">
          <button
            type="button"
            onClick={() => setShowNewSessionDialog(true)}
            className="flex items-center justify-end gap-2 mb-4 cursor-pointer"
          >
            <span className="size-5 rounded-full bg-[radial-gradient(circle_at_center,_#fbcfe8_0%,_#c026d3_50%,_#6b21a8_100%)] shadow-[0_0_10px_rgba(168,85,247,0.8)]" />
            <span className="text-sm font-albert">Borrar/ Nueva búsqueda</span>
          </button>
        </div>
        {displayedMessages.length > 0 && (
          <div
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-6 flex flex-col gap-12 mt-4"
          >
            {displayedMessages.map((msg, index) => (
              <div
                key={index}
                className={`flex flex-col max-w-[70%] ${
                  msg.role === "user"
                    ? "self-end items-end"
                    : "self-start items-start w-full max-w-full"
                }`}
              >
                {msg.role === "user" ? (
                  <div className="bg-[#F5F5F5] border-[#D9D9D9] border rounded-[34px] py-3 px-10 text-lg font-light">
                    <ChatMessageContent text={msg.content} />
                  </div>
                ) : (
                  <div className="max-w-[78%] font-light text-lg">
                    <ChatMessageContent text={msg.content} />
                  </div>
                )}
              </div>
            ))}

            {MOCK_MODE && isAssistantResponding && (
              <div className="flex flex-col gap-2">
                <span className="text-xs text-slate-400 italic">
                  Respondiendo...
                </span>
                <div className="border-t border-slate-400 w-[78%]" />
              </div>
            )}
          </div>
        )}

        <form
          onSubmit={handleSend}
          className="mt-14"
        >
          <div className="mt-4 bg-white border-[#D9D9D9] border rounded-[34px] px-6 min-h-[110px] flex items-center justify-between gap-4  shadow-[-2px_-2px_90px_90px_rgba(201,238,244,0.65)]">
            <textarea
              rows={2}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={MOCK_MODE ? false : loading || !hasCredits || initializing}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault()
                  handleSend(e as unknown as React.FormEvent)
                }
              }}
              placeholder={placeholderText}
                className={`flex-1 pl-4 bg-transparent outline-none resize-none text-lg
                placeholder:text-lg placeholder:text-black placeholder:font-light placeholder:leading-relaxed overflow-hidden
                disabled:opacity-50
                ${mockStep === 0 ? 'py-3' : 'mt-6'}
              `}
            />
            <button
              type="submit"
              disabled={ MOCK_MODE ? !input.trim(): loading || !input.trim() || !hasCredits || initializing}
              className="flex items-center gap-3 cursor-pointer justify-center shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-brand-textSecondary text-sm mt-2">
                GANDI IA
              </span>
              <img
                src={gandiIa}
                alt="IA"
                className="w-12 h-12"
              />
            </button>
          </div>
        </form>
        {displayedMessages.length > 0 && (
          <div className="h-[250px] border-t pt-10 border-[#D9D9D9] mt-12 flex flex-col justify-between">
            <div className="flex flex-col justify-between h-full">
              <h2 className="text-lg">
                Si no tienes otra consulta, selecciona la fuente de prospección:
              </h2>
              <div>
                {SOURCE_OPTIONS.map((source) => (
                  <div
                    key={source.value}
                    className="flex gap-2"
                  >
                    <input
                      className="rounded-lg"
                      type="checkbox"
                      id={source.value}
                    />
                    <label
                      className=""
                      htmlFor={source.value}
                    >
                      {source.label}
                    </label>
                  </div>
                ))}
              </div>
              <p className="text-lg">
                ¡Listo! Ya puedes activar tu búsqueda, presiona Ejecutar.
              </p>
            </div>
          </div>
        )}
        <div className="flex justify-between mt-10 border-t border-[#D9D9D9] pt-10 px-4">
          <ScraperFilters
            activeProfileId={config.profile_id}
            onChangeProfile={(profileId) =>
              persistConfig("profile_id", profileId)
            }
          />
          <div className="flex gap-4">
            <span className="bg-[#F5F5F5] rounded-full h-12 w-[46px] flex items-center justify-center">
              <img
                src={pila}
                alt=""
              />
            </span>
            <div>
              <label className="font-bold text-[#727272] text-[13px]">
                CRÉDITOS/RESULTADOS
              </label>
              <div className="flex flex-col mt-2">
                <p className="text-lg text-left font-bold text-brand-textPrimary">
                  {user?.credits ?? 0} créditos = {user?.credits ?? 0}{" "}
                  resultados <br /> disponibles
                </p>
              </div>
            </div>
          </div>
          <div className="flex gap-4">
            <span className="bg-[#F5F5F5] rounded-full h-12 w-[46px] flex items-center justify-center">
              <img
                src={pilaConsumption}
                alt=""
              />
            </span>
            <div>
              <label className="font-bold text-[#727272] text-[13px]">
                ESTA BÚSQUEDA
              </label>
              <div className="flex flex-col mt-2">
                <p className="text-lg text-left font-bold text-brand-textPrimary">
                  25 resultados
                </p>
                <p className="text-lg text-left font-bold text-brand-textPrimary/40 hover:text-brand-textPrimary/60">
                  (cambiar)
                </p>
              </div>
            </div>
          </div>
        </div>

        <ConfirmDialog
          open={showNewSessionDialog}
          title={text("scrapers", "new_search_confirm_title")}
          description={text("scrapers", "new_search_confirm_body")}
          confirmLabel={text("scrapers", "new_search_confirm_confirm")}
          cancelLabel={text("scrapers", "new_search_confirm_cancel")}
          loading={resetting}
          icon={<RotateCcw className="w-6 h-6" />}
          onConfirm={MOCK_MODE ? handleNewSessionMocked : handleNewSession} 
          onCancel={() => !resetting && setShowNewSessionDialog(false)}
        />
      </div>
    </>
  )
}

export default ScraperSearchWorkspace
