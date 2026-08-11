import { ScraperConfigDraft } from "../../services/scraperService";
import gear from "../../../public/assets/icons/ItemsDashboard/gear.png";
import location from "../../../public/assets/icons/ItemsDashboard/location.png";
import list from "../../../public/assets/icons/ItemsScrapers/List.png";
import search from "../../../public/assets/icons/ItemsScrapers/search.png";
import message from "../../../public/assets/icons/ItemsScrapers/message.png";
import keyword from "../../../public/assets/icons/ItemsScrapers/keyword.png";
import FilterSelect from "../jobResults/FilterSelect";

interface ScraperFormProps {
  formData: any;
  onChange: (field: keyof ScraperConfigDraft, value: any) => void;
}

const LOCATION_OPTIONS = [
  "Argentina",
  "México",
  "España",
  "Colombia",
  "Chile",
  "Uruguay",
  "Perú",
  "Remoto",
].map((item) => ({ value: item, label: item }));

const LANGUAGE_OPTIONS = [
  { value: "es", label: "Español (es)" },
  { value: "en", label: "English (en)" },
  { value: "pt", label: "Português (pt)" },
  { value: "fr", label: "Français (fr)" },
  { value: "de", label: "Deutsch (de)" },
];

const COMPANY_AREA_OPTIONS = [
  "Direccion",
  "Gerencia",
  "RR.HH.",
  "Marketing",
  "Administración",
  "Logística",
  "Ingeniería",
  "Ventas",
].map((item) => ({ value: item, label: item }));

const SEARCH_TYPE_OPTIONS = [
  { value: "WEB", label: "Google (búsqueda web)" },
  { value: "LOCAL", label: "Google Maps (próximamente)", disabled: true },
  { value: "LINKEDIN_COMPANIES", label: "LinkedIn Empresas (próximamente)", disabled: true },
  { value: "LINKEDIN_POSTS", label: "LinkedIn Publicaciones (próximamente)", disabled: true },
];

const TARGET_ENTITY_TYPE_OPTIONS = [
  { value: "COMPANIES", label: "Empresas" },
  { value: "PEOPLE", label: "Personas" },
  { value: "PROJECTS", label: "Proyectos" },
  { value: "JOBS", label: "Empleos" },
];

const COMPANY_SIZE_OPTIONS = [
  { value: "ALL", label: "Todas" },
  { value: "LARGE", label: "Grandes compañías" },
  { value: "PYMES", label: "Pymes" },
  { value: "LOCAL", label: "Negocios locales" },
];

const ScraperForm: React.FC<ScraperFormProps> = ({ formData, onChange }) => {
  return (
    <div className="w-full">
      <form
        className="p-4 grid grid-cols-1 gap-y-5"
        onSubmit={(e) => e.preventDefault()}
      >
        {formData.target_entity_type === "PEOPLE" && (
          <fieldset className="flex gap-3 items-start">
            <span className="bg-[#F5F5F5] w-10 h-10 flex justify-center items-center rounded-full shrink-0 mt-1">
              <img src={search} alt="" className="w-4 h-4" />
            </span>
            <div className="flex-1 min-w-0">
              <label className="font-bold text-[#727272] text-[11px] uppercase">Cargo / Rol profesional</label>
              <input
                type="text"
                placeholder="(ej.: Frontend Developer)"
                value={formData.role || ""}
                onChange={(e) => onChange("role", e.target.value)}
                className="w-full text-sm text-gray-700 border-b border-dotted border-gray-300 pb-1 bg-transparent outline-none focus:border-cyan-500 mt-1"
              />
            </div>
          </fieldset>
        )}

        <fieldset className="flex gap-3 items-start">
          <span className="bg-[#F5F5F5] w-10 h-10 flex justify-center items-center rounded-full shrink-0 mt-1">
            <img className="h-4 w-2.5" src={location} alt="" />
          </span>
          <div className="flex-1 min-w-0">
            <label className="font-bold text-[#727272] text-[11px] uppercase block mb-1">
              Ubicación
            </label>
            <FilterSelect
              value={formData.location || ""}
              options={LOCATION_OPTIONS}
              placeholder="(elige país o remoto)"
              onChange={(value) => onChange("location", value)}
            />
          </div>
        </fieldset>

        <fieldset className="flex gap-3 items-start">
          <span className="bg-[#F5F5F5] w-10 h-10 flex justify-center items-center rounded-full shrink-0 mt-1">
            <img className="w-4 h-4" src={gear} alt="" />
          </span>
          <div className="flex-1 min-w-0">
            <label className="font-bold text-[#727272] text-[11px] uppercase block mb-1">
              Fuente de datos
            </label>
            <FilterSelect
              value={formData.search_type || "WEB"}
              options={SEARCH_TYPE_OPTIONS}
              placeholder="Google (búsqueda web)"
              onChange={(value) => onChange("search_type", value)}
            />
          </div>
        </fieldset>

        <fieldset className="flex gap-3 items-start">
          <span className="bg-[#F5F5F5] w-10 h-10 flex justify-center items-center rounded-full shrink-0 mt-1">
            <img className="w-3.5 h-4" src={list} alt="" />
          </span>
          <div className="flex-1 min-w-0">
            <label className="font-bold text-[#727272] text-[11px] uppercase block mb-1">
              Espera recibir
            </label>
            <FilterSelect
              value={formData.target_entity_type || "JOBS"}
              options={TARGET_ENTITY_TYPE_OPTIONS}
              placeholder="Oportunidades de empleo"
              onChange={(value) => onChange("target_entity_type", value)}
            />
          </div>
        </fieldset>

        {formData.target_entity_type !== "JOBS" && (
          <fieldset className="flex gap-3 items-start">
            <span className="bg-[#F5F5F5] w-10 h-10 flex justify-center items-center rounded-full shrink-0 mt-1">
              <img className="w-3.5 h-4" src={list} alt="" />
            </span>
            <div className="flex-1 min-w-0">
              <label className="font-bold text-[#727272] text-[11px] uppercase block mb-1">
                Tamaño de la empresa
              </label>
              <FilterSelect
                value={formData.company_size || "ALL"}
                options={COMPANY_SIZE_OPTIONS}
                placeholder="Todas"
                onChange={(value) => onChange("company_size", value)}
              />
            </div>
          </fieldset>
        )}

        <fieldset className="flex gap-3 items-start">
          <span className="bg-[#F5F5F5] w-10 h-10 flex justify-center items-center rounded-full shrink-0 mt-1">
            <img className="w-4 h-4" src={gear} alt="" />
          </span>
          <div className="flex-1 min-w-0">
            <label className="font-bold text-[#727272] text-[11px] uppercase">Industrias</label>
            <input
              type="text"
              placeholder="(ej.: Tecnología, Salud)"
              value={formData.industries || ""}
              onChange={(e) => onChange("industries", e.target.value)}
              className="w-full text-sm text-gray-700 border-b border-dotted border-gray-300 pb-1 bg-transparent outline-none focus:border-cyan-500 mt-1"
            />
          </div>
        </fieldset>

        <fieldset className="flex gap-3 items-start">
          <span className="bg-[#F5F5F5] w-10 h-10 flex justify-center items-center rounded-full shrink-0 mt-1">
            <img className="w-3.5 h-4" src={list} alt="" />
          </span>
          <div className="flex-1 min-w-0">
            <label className="font-bold text-[#727272] text-[11px] uppercase block mb-1">
              Área de la empresa
            </label>
            <FilterSelect
              value={formData.company_area || ""}
              options={COMPANY_AREA_OPTIONS}
              placeholder="(ej.: Ingeniería, RR.HH.)"
              onChange={(value) => onChange("company_area", value)}
            />
          </div>
        </fieldset>

        <fieldset className="flex gap-3 items-start">
          <span className="bg-[#F5F5F5] rounded-full w-10 h-10 flex items-center justify-center shrink-0 mt-1">
            <img className="h-4 w-4" src={message} alt="" />
          </span>
          <div className="flex-1 min-w-0">
            <label className="font-bold text-[#727272] text-[11px] uppercase block mb-1">
              Idioma
            </label>
            <FilterSelect
              value={formData.language || "es"}
              options={LANGUAGE_OPTIONS}
              placeholder="Español (es)"
              onChange={(value) => onChange("language", value)}
            />
          </div>
        </fieldset>

        <fieldset className="flex gap-3 items-start">
          <span className="bg-[#F5F5F5] rounded-full w-10 h-10 flex items-center justify-center shrink-0 mt-1">
            <img className="h-5 w-4" src={keyword} alt="" />
          </span>
          <div className="flex-1 min-w-0">
            <label className="text-[11px] font-bold text-[#727272] uppercase">
              Palabras clave
            </label>
            <input
              type="text"
              placeholder="(ej.: react, remoto, freelance)"
              value={formData.keywords || ""}
              onChange={(e) => onChange("keywords", e.target.value)}
              className="w-full text-sm text-gray-700 border-b border-dotted border-gray-300 pb-1 bg-transparent outline-none focus:border-cyan-500 mt-1"
            />
          </div>
        </fieldset>

        <fieldset className="flex gap-3 items-start">
          <span className="bg-[#F5F5F5] rounded-full w-10 h-10 flex items-center justify-center shrink-0 mt-1">
            <img className="h-4 w-4" src={gear} alt="" />
          </span>
          <div className="flex-1 min-w-0">
            <label className="text-[11px] font-bold text-[#727272] uppercase">
              Cantidad de resultados
            </label>
            <input
              type="number"
              min={1}
              max={100}
              value={formData.limit ?? 25}
              onChange={(e) => onChange("limit", Number(e.target.value))}
              className="w-full text-sm text-gray-700 border-b border-dotted border-gray-300 pb-1 bg-transparent outline-none focus:border-cyan-500 mt-1"
            />
          </div>
        </fieldset>
      </form>
    </div>
  );
};

export default ScraperForm;
