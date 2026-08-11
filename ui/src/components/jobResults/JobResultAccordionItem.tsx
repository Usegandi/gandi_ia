import * as Accordion from "@radix-ui/react-accordion";
import { ChevronUp } from "lucide-react";
import gear from "../../../public/assets/icons/ItemsDashboard/gear.png";
import locationIcon from "../../../public/assets/icons/ItemsDashboard/location.png";
import phoneIcon from "../../../public/assets/icons/ItemsResults/phone-icon.png";
import emailIcon from "../../../public/assets/icons/ItemsResults/email-icon.png";
import webIcon from "../../../public/assets/icons/Sidebar/Earth.png";
import userIcon from "../../../public/assets/icons/ItemsResults/user-results.png";
import starWhite from "../../../public/assets/icons/ItemsResults/star-white.png";
import { JobResult } from "../../types/jobResult";
import { useNavigate } from "react-router-dom";

interface JobResultAccordionItemProps {
  item: JobResult;
  selected: boolean;
  onSelect: (checked: boolean) => void;
}

const JobResultAccordionItem: React.FC<JobResultAccordionItemProps> = ({
  item,
  selected,
  onSelect,
}) => {
  const navigate = useNavigate();
  return (
    <Accordion.Item
      value={item.id.toString()}
      className="
    group
    [&:has(+[data-state=open])>div]:border-b-0
  "
    >
      <div
        className="
      border-b border-gray-200
      group-data-[state=open]:border-b-0
      group-data-[state=open]:bg-white
      group-data-[state=open]:rounded-4xl
      group-data-[state=open]:shadow-[0px_4px_10px_0px_#00000040]
    "
      >
        <Accordion.Trigger className="group w-full px-4">
          <div className="flex flex-col pt-3 pb-10 w-full">
            <div className="flex justify-between w-full pb-2">
              <input
                className="w-4 h-4 cursor-pointer"
                type="checkbox"
                checked={selected}
                onChange={(e) => onSelect(e.target.checked)}
                onClick={(e) => e.stopPropagation()}
              />
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-gray-500 group-data-[state=open]:hidden">
                  Abrir contacto
                </span>
                <ChevronUp className="w-6 h-6 text-gray-500 transition-transform duration-300 group-data-[state=open]:rotate-180" />
              </div>
            </div>

            <div className="px-10 flex gap-5">
              <div className="w-12 h-12 rounded-full bg-[#F5F5F5] flex items-center justify-center font-bold text-[#727272]">
                {item.company
                  ? item.company[0].toUpperCase()
                  : item.title
                    ? item.title[0].toUpperCase()
                    : "J"}
              </div>
              <div className="flex flex-col items-start">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-bold text-lg">{item.title}</h2>
                  {item.is_opportunity && (
                    <span className="text-[10px] font-bold uppercase tracking-wide bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      Guardado
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                  <div className="flex items-center gap-4">
                    <span className="bg-blue-300/10 text-brand-textPrimary w-[91px] h-7 flex justify-center items-center rounded-full font-bold text-xs">
                      {item.match_score}% Match
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <img src={gear} alt="" className="w-[17px] h-[17px]" />
                    <span className="font-medium text-xs">
                      {item.company || "N/A"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <img
                      src={locationIcon}
                      alt=""
                      className="w-[9px] h-[17px]"
                    />
                    <span className="font-medium text-xs">
                      {item.location || "Remoto"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Accordion.Trigger>

        <Accordion.Content className=" bg-white border-b border-gray-200 pb-10 rounded-4xl">
          <div className="flex justify-evenly">
            <div className="flex flex-col max-w-lg gap-3 pl-[70px]">
              <h1 className="font-bold text-xs text-[#727272]">RESUMEN</h1>
              <p className="text-xs">{item.description}</p>
              <div className="flex flex-col gap-3 mt-6">
                <h1 className="font-bold text-xs text-[#727272]">DATOS</h1>
                <div className="flex justify-center gap-4">
                  <span className="w-[88px] h-[88px] rounded-full border border-black"></span>
                  <span className="w-[88px] h-[88px] rounded-full border border-black"></span>
                  <span className="w-[88px] h-[88px] rounded-full border border-black"></span>
                  <span className="w-[88px] h-[88px] rounded-full border border-black"></span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 mt-10">
                <h2 className="text-[#727272] font-bold">
                  Convierte este prospecto <br /> en Oportunidad:
                </h2>
                <button
                  onClick={() => navigate("/opportunities")}
                  className="flex items-center gap-2 justify-center bg-[#00C5D0] hover:bg-cyan-400 transition font-semibold text-white w-[178px] h-[47px] rounded-full text-sm"
                >
                  <img src={starWhite} alt="" />
                  GUARDAR
                </button>
              </div>
            </div>

            <div className="w-72 pl-8 border-l border-gray-300 -mt-[90px] ">
              <h3 className="text-xs text-[#727272] font-semibold mb-5 text-left">
                INFORMACIÓN DE CONTACTO
              </h3>
              <div className="space-y-6 text-sm text-gray-700">
                <ContactLine
                  icon={locationIcon}
                  iconClass="w-[9px] h-[17px]"
                  value={item.contact_address}
                  placeholder="Dirección pendiente..."
                />
                <ContactLine
                  icon={phoneIcon}
                  iconClass="w-4 h-[17px]"
                  value={item.contact_phone}
                  placeholder="Teléfono pendiente..."
                />
                <ContactLine
                  icon={emailIcon}
                  iconClass="w-[17px] h-[12px]"
                  value={item.contact_email}
                  placeholder="Email pendiente..."
                />
                <div
                  className={`flex gap-3 items-center ${item.contact_website ? "" : "opacity-30"}`}
                >
                  <img className="w-[17px] h-[17px]" src={webIcon} alt="" />
                  {item.contact_website ? (
                    <a
                      href={item.contact_website}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm"
                    >
                      {item.contact_website.replace(/^https?:\/\//, "")}
                    </a>
                  ) : (
                    <p className="text-sm truncate">Sitio web pendiente...</p>
                  )}
                </div>
                <div className="flex gap-3 items-center">
                  <img className="w-[14px] h-[17px]" src={userIcon} alt="" />
                  <div className="text-sm text-left">
                    <p className="font-bold">{item.company || "N/A"}</p>
                    {item.source_url && (
                      <a
                        href={item.source_url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs mt-1"
                      >
                        Director de Marketing
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Accordion.Content>
      </div>
      <hr className="hidden group-data-[state=open]:block h-[2px] mt-8" />
    </Accordion.Item>
  );
};

const ContactLine: React.FC<{
  icon: string;
  iconClass: string;
  value?: string;
  placeholder: string;
}> = ({ icon, iconClass, value, placeholder }) => (
  <div className={`flex items-center gap-3 ${value ? "" : "opacity-30"}`}>
    <img src={icon} alt="" className={iconClass} />
    <p className="text-sm truncate" title={value}>
      {value || placeholder}
    </p>
  </div>
);

export default JobResultAccordionItem;
