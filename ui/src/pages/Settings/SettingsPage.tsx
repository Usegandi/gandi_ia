import React, { useCallback, useEffect, useState } from "react";
import { Settings, ImageIcon, MessageSquare, Search, Type, Coins, List, Sparkles } from "lucide-react";
import AppPage from "../../components/layout/AppPage";
import api from "../../services/api";
import { usePlatform } from "../../contexts/PlatformContext";
import { PLATFORM_FALLBACK } from "../../constants/platformDefaults";
import defaultLogo from "../../../public/assets/icons/ISO GANDI.png";

type UiTexts = typeof PLATFORM_FALLBACK.ui_texts;

interface AdminConfig {
  site_name: string;
  assistant_name: string;
  site_tagline: string;
  logo_url: string | null;
  chat_opening_message: string;
  scraper_defaults: typeof PLATFORM_FALLBACK.scraper_defaults;
  ui_texts: UiTexts;
  plan_credits: typeof PLATFORM_FALLBACK.plan_credits;
  pagination: typeof PLATFORM_FALLBACK.pagination;
  gemini_settings: typeof PLATFORM_FALLBACK.gemini_settings;
  default_user_credits: number;
}

const PLAN_CREDIT_LABELS: {
  key: keyof typeof PLATFORM_FALLBACK.plan_credits;
  label: string;
  hint?: string;
}[] = [
  { key: "free", label: "Gratis / registro", hint: "Créditos al crear una cuenta nueva" },
  { key: "launchpad", label: "Launchpad" },
  { key: "professional", label: "Professional" },
  { key: "agency", label: "Agency" },
];

const SECTION_LABELS: { key: keyof UiTexts; label: string }[] = [
  { key: "meta", label: "SEO / Meta" },
  { key: "dashboard", label: "Dashboard" },
  { key: "scrapers", label: "Prospección" },
  { key: "auth", label: "Autenticación" },
  { key: "sidebar", label: "Sidebar" },
];

const SettingsPage: React.FC = () => {
  const { refresh: refreshPublic } = usePlatform();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState<AdminConfig | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [removeLogo, setRemoveLogo] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("brand");

  const loadConfig = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get("/platform/config/admin/");
      setForm(response.data);
      setLogoFile(null);
      setRemoveLogo(false);
    } catch (err) {
      console.error(err);
      setError("No se pudo cargar la configuración. ¿Tenés permisos de administrador?");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const updateField = <K extends keyof AdminConfig>(key: K, value: AdminConfig[K]) => {
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev));
    setSuccess(false);
  };

  const updateScraperDefault = (key: string, value: string | number) => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            scraper_defaults: { ...prev.scraper_defaults, [key]: value },
          }
        : prev
    );
    setSuccess(false);
  };

  const updatePlanCredit = (key: keyof typeof PLATFORM_FALLBACK.plan_credits, value: number) => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            plan_credits: { ...prev.plan_credits, [key]: value },
            default_user_credits: key === "free" ? value : prev.default_user_credits,
          }
        : prev
    );
    setSuccess(false);
  };

  const updatePagination = (key: keyof typeof PLATFORM_FALLBACK.pagination, value: number) => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            pagination: { ...prev.pagination, [key]: value },
          }
        : prev
    );
    setSuccess(false);
  };

  const updateGeminiSetting = (
    key: keyof typeof PLATFORM_FALLBACK.gemini_settings,
    value: number
  ) => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            gemini_settings: { ...prev.gemini_settings, [key]: value },
          }
        : prev
    );
    setSuccess(false);
  };

  const updateUiText = (section: keyof UiTexts, key: string, value: string) => {
    setForm((prev) =>
      prev
        ? {
            ...prev,
            ui_texts: {
              ...prev.ui_texts,
              [section]: { ...prev.ui_texts[section], [key]: value },
            },
          }
        : prev
    );
    setSuccess(false);
  };

  const handleSave = async () => {
    if (!form) return;
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      const body = new FormData();
      body.append("site_name", form.site_name);
      body.append("assistant_name", form.assistant_name);
      body.append("site_tagline", form.site_tagline);
      body.append("chat_opening_message", form.chat_opening_message);
      body.append("plan_credits", JSON.stringify(form.plan_credits));
      body.append("pagination", JSON.stringify(form.pagination));
      body.append("gemini_settings", JSON.stringify(form.gemini_settings));
      body.append("default_user_credits", String(form.plan_credits.free));
      body.append("scraper_defaults", JSON.stringify(form.scraper_defaults));
      body.append("ui_texts", JSON.stringify(form.ui_texts));
      if (removeLogo) body.append("remove_logo", "true");
      if (logoFile) body.append("logo", logoFile);

      await api.patch("/platform/config/admin/", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshPublic();
      await loadConfig();
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setError("Error al guardar. Revisá los campos e intentá de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const previewLogo = logoFile
    ? URL.createObjectURL(logoFile)
    : removeLogo
      ? defaultLogo
      : form?.logo_url || defaultLogo;

  if (loading) {
    return <AppPage loading />;
  }

  if (!form) {
    return (
      <AppPage maxWidth="md">
        <div className="py-16 text-center text-red-600">{error}</div>
      </AppPage>
    );
  }

  const navItems = [
    { id: "brand", label: "Marca y logo", icon: ImageIcon },
    { id: "chat", label: "Chat IA", icon: MessageSquare },
    { id: "scraper", label: "Defaults búsqueda", icon: Search },
    { id: "plans", label: "Créditos por plan", icon: Coins },
    { id: "pagination", label: "Paginación", icon: List },
    { id: "gemini", label: "Gemini API", icon: Sparkles },
    { id: "texts", label: "Textos estáticos", icon: Type },
  ];

  return (
    <AppPage
      maxWidth="md"
      icon={<Settings className="text-[#083287]" size={28} />}
      title="Configuraciones"
      subtitle="Nombre del proyecto, logo, textos y parámetros por defecto de toda la plataforma."
      actions={
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="bg-blue-900 text-white font-semibold px-6 py-2.5 rounded-full hover:bg-blue-800 disabled:opacity-50"
        >
          {saving ? "Guardando..." : "Guardar cambios"}
        </button>
      }
      contentClassName="pb-12"
    >
        {error && (
          <div className="bg-red-50 text-red-600 border border-red-100 rounded-xl px-4 py-3 text-sm">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-green-50 text-green-700 border border-green-100 rounded-xl px-4 py-3 text-sm">
            Configuración guardada correctamente.
          </div>
        )}

        <div className="flex gap-6 flex-col lg:flex-row">
          <nav className="flex lg:flex-col gap-2 lg:w-52 shrink-0 overflow-x-auto">
            {navItems.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveSection(id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-sm whitespace-nowrap ${
                  activeSection === id
                    ? "bg-[#EDFEFF] text-[#083287] font-semibold"
                    : "text-[#727272] hover:bg-slate-50"
                }`}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </nav>

          <div className="flex-1 bg-white rounded-[28px] shadow-md p-6 flex flex-col gap-5">
            {activeSection === "brand" && (
              <>
                <Field label="Nombre del proyecto" hint="Se usa en toda la app como {site_name}">
                  <input
                    className={inputClass}
                    value={form.site_name}
                    onChange={(e) => updateField("site_name", e.target.value)}
                  />
                </Field>
                <Field label="Nombre del asistente IA" hint="Placeholder {assistant_name}">
                  <input
                    className={inputClass}
                    value={form.assistant_name}
                    onChange={(e) => updateField("assistant_name", e.target.value)}
                  />
                </Field>
                <Field label="Tagline">
                  <input
                    className={inputClass}
                    value={form.site_tagline}
                    onChange={(e) => updateField("site_tagline", e.target.value)}
                  />
                </Field>
                <Field label="Logo" hint="PNG o JPG. Se muestra en sidebar y auth.">
                  <div className="flex items-center gap-4 flex-wrap">
                    <img src={previewLogo} alt="" className="h-14 w-14 object-contain rounded-xl border" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        setLogoFile(e.target.files?.[0] ?? null);
                        setRemoveLogo(false);
                      }}
                      className="text-sm"
                    />
                    {form.logo_url && !removeLogo && (
                      <button
                        type="button"
                        onClick={() => {
                          setRemoveLogo(true);
                          setLogoFile(null);
                        }}
                        className="text-red-600 text-sm hover:underline"
                      >
                        Quitar logo
                      </button>
                    )}
                  </div>
                </Field>
              </>
            )}

            {activeSection === "plans" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PLAN_CREDIT_LABELS.map(({ key, label, hint }) => (
                  <Field key={key} label={label} hint={hint}>
                    <input
                      type="number"
                      min={0}
                      className={inputClass}
                      value={form.plan_credits[key]}
                      onChange={(e) => updatePlanCredit(key, Number(e.target.value))}
                    />
                  </Field>
                ))}
              </div>
            )}

            {activeSection === "pagination" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Resultados por página"
                  hint="Prospectos en la página de Resultados (1-100)."
                >
                  <input
                    type="number"
                    min={1}
                    max={100}
                    className={inputClass}
                    value={form.pagination.job_results_page_size}
                    onChange={(e) =>
                      updatePagination("job_results_page_size", Number(e.target.value))
                    }
                  />
                </Field>
                <Field
                  label="Oportunidades por página"
                  hint="Leads en la página de Oportunidades (1-100)."
                >
                  <input
                    type="number"
                    min={1}
                    max={100}
                    className={inputClass}
                    value={form.pagination.opportunities_page_size}
                    onChange={(e) =>
                      updatePagination("opportunities_page_size", Number(e.target.value))
                    }
                  />
                </Field>
                <Field
                  label="Resultados por ejecución"
                  hint="Filas en la tabla de resultados al ver una ejecución de scraping (1-100)."
                >
                  <input
                    type="number"
                    min={1}
                    max={100}
                    className={inputClass}
                    value={form.pagination.scraping_job_results_page_size}
                    onChange={(e) =>
                      updatePagination("scraping_job_results_page_size", Number(e.target.value))
                    }
                  />
                </Field>
              </div>
            )}

            {activeSection === "chat" && (
              <Field
                label="Mensaje inicial del chat"
                hint="Usá {assistant_name} y {site_name} como variables."
              >
                <textarea
                  className={`${inputClass} min-h-[140px] resize-y`}
                  value={form.chat_opening_message}
                  onChange={(e) => updateField("chat_opening_message", e.target.value)}
                />
              </Field>
            )}

            {activeSection === "gemini" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Field
                  label="Reintentos por timeout"
                  hint="Cantidad de reintentos si Gemini no responde a tiempo (0-10)."
                >
                  <input
                    type="number"
                    min={0}
                    max={10}
                    className={inputClass}
                    value={form.gemini_settings.retry_max_on_timeout}
                    onChange={(e) =>
                      updateGeminiSetting("retry_max_on_timeout", Number(e.target.value))
                    }
                  />
                </Field>
                <Field
                  label="Reintentos por error 503"
                  hint="Cantidad de reintentos si Gemini devuelve Service Unavailable (0-10)."
                >
                  <input
                    type="number"
                    min={0}
                    max={10}
                    className={inputClass}
                    value={form.gemini_settings.retry_max_on_503}
                    onChange={(e) =>
                      updateGeminiSetting("retry_max_on_503", Number(e.target.value))
                    }
                  />
                </Field>
                <Field
                  label="Espera entre reintentos (seg)"
                  hint="Pausa en segundos antes de cada reintento (0-60)."
                >
                  <input
                    type="number"
                    min={0}
                    max={60}
                    step={0.5}
                    className={inputClass}
                    value={form.gemini_settings.retry_delay_seconds}
                    onChange={(e) =>
                      updateGeminiSetting("retry_delay_seconds", Number(e.target.value))
                    }
                  />
                </Field>
              </div>
            )}

            {activeSection === "scraper" && (
              <>
                <Field label="Nombre por defecto de búsqueda">
                  <input
                    className={inputClass}
                    value={form.scraper_defaults.name}
                    onChange={(e) => updateScraperDefault("name", e.target.value)}
                  />
                </Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Idioma">
                    <input
                      className={inputClass}
                      value={form.scraper_defaults.language}
                      onChange={(e) => updateScraperDefault("language", e.target.value)}
                    />
                  </Field>
                  <Field label="Tipo de búsqueda">
                    <select
                      className={inputClass}
                      value={form.scraper_defaults.search_type}
                      onChange={(e) => updateScraperDefault("search_type", e.target.value)}
                    >
                      <option value="WEB">Web General</option>
                      <option value="LOCAL">Google Maps</option>
                    </select>
                  </Field>
                  <Field label="Match level (1-100)">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      className={inputClass}
                      value={form.scraper_defaults.match_level}
                      onChange={(e) =>
                        updateScraperDefault("match_level", Number(e.target.value))
                      }
                    />
                  </Field>
                  <Field label="Score mínimo absoluto (1-100)">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      className={inputClass}
                      value={form.scraper_defaults.min_match_score}
                      onChange={(e) =>
                        updateScraperDefault("min_match_score", Number(e.target.value))
                      }
                    />
                  </Field>
                  <Field label="Límite de resultados">
                    <input
                      type="number"
                      min={1}
                      className={inputClass}
                      value={form.scraper_defaults.limit}
                      onChange={(e) => updateScraperDefault("limit", Number(e.target.value))}
                    />
                  </Field>
                  <Field
                    label="Queries a buscar"
                    hint="Cantidad de consultas distintas que genera el optimizador y ejecuta en Google (1-10)."
                  >
                    <input
                      type="number"
                      min={1}
                      max={10}
                      className={inputClass}
                      value={form.scraper_defaults.queries_to_search}
                      onChange={(e) =>
                        updateScraperDefault("queries_to_search", Number(e.target.value))
                      }
                    />
                  </Field>
                </div>
                <Field label="Título de perfil por defecto">
                  <input
                    className={inputClass}
                    value={form.scraper_defaults.default_profile_title}
                    onChange={(e) =>
                      updateScraperDefault("default_profile_title", e.target.value)
                    }
                  />
                </Field>
              </>
            )}

            {activeSection === "texts" && (
              <div className="flex flex-col gap-8">
                <p className="text-sm text-[#727272]">
                  Placeholders: <code className="bg-slate-100 px-1 rounded">{"{site_name}"}</code>,{" "}
                  <code className="bg-slate-100 px-1 rounded">{"{assistant_name}"}</code>
                </p>
                {SECTION_LABELS.map(({ key, label }) => (
                  <div key={key} className="flex flex-col gap-3">
                    <h3 className="font-bold text-[#083287] border-b pb-2">{label}</h3>
                    {Object.entries(form.ui_texts[key] ?? {}).map(([textKey, textValue]) => (
                      <Field key={textKey} label={textKey}>
                        <textarea
                          className={`${inputClass} min-h-[72px] resize-y text-sm`}
                          value={textValue}
                          onChange={(e) => updateUiText(key, textKey, e.target.value)}
                        />
                      </Field>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <p className="text-xs text-[#727272] text-center">
          También podés editar desde Django Admin en{" "}
          <a href="/panel-control/platform/platformconfig/1/change/" className="text-blue-900 underline">
            /panel-control/
          </a>
        </p>
    </AppPage>
  );
};

const inputClass =
  "w-full rounded-xl border border-[#F0F0F0] bg-[#FBFAFA] px-4 py-2.5 text-sm outline-none focus:border-[#00C5D0]";

const Field: React.FC<{
  label: string;
  hint?: string;
  children: React.ReactNode;
}> = ({ label, hint, children }) => (
  <label className="flex flex-col gap-1.5">
    <span className="flex items-center gap-1.5 text-sm font-semibold text-[#083287]">
      {label}
      {hint && (
        <span className="relative inline-flex group">
          <span
            className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-amber-100/70 text-[10px] font-bold leading-none text-amber-800/80 cursor-help"
            aria-label="Más información"
            title={hint}
          >
            ?
          </span>
          <span
            role="tooltip"
            className="pointer-events-none absolute left-1/2 bottom-[calc(100%+6px)] z-30 w-56 -translate-x-1/2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-normal leading-snug text-[#727272] shadow-lg opacity-0 transition-opacity duration-150 group-hover:opacity-100"
          >
            {hint}
          </span>
        </span>
      )}
    </span>
    {children}
  </label>
);

export default SettingsPage;
