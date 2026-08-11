import OpportunityNotes from "./OpportunityNotes"
import { JobResult } from "../../../types/jobResult"
import * as Accordion from "@radix-ui/react-accordion"
import { ChevronDown } from "lucide-react"
import star from "../../../../public/assets/icons/ItemsDashboard/star-color.png"
import gear from "../../../../public/assets/icons/ItemsDashboard/gear.png"
import location from "../../../../public/assets/icons/ItemsDashboard/location.png"
import date from "../../../../public/assets/icons/ItemsDashboard/date.png"
import phone from "../../../../public/assets/icons/ItemsResults/phone-icon.png"
import email from "../../../../public/assets/icons/ItemsResults/email-icon.png"
import people from "../../../../public/assets/icons/ItemsResults/user-results.png"
import earth from "../../../../public/assets/icons/Sidebar/Earth.png"
import link from "../../../../public/assets/icons/ItemsOpportunities/link-icon.png"
import contact from "../../../../public/assets/icons/ItemsOpportunities/contact-icon.png"
interface OpportunityCardProps {
  opp: JobResult
  submittingId: number | null
  notesOpen: boolean
  onToggleNotes: () => void
  onUnsave: () => void
  isMockOpp?: boolean
}

const OpportunityCard: React.FC<OpportunityCardProps> = ({
  opp,
  isMockOpp = false,
}) => {
  const sourceUrl = opp.source_url?.trim() || ""
  const websiteUrl = opp.contact_website?.trim() || ""
  const urlsMatch = Boolean(
    sourceUrl && websiteUrl && urlsMatchNormalized(sourceUrl, websiteUrl),
  )
  const verFuenteUrl = sourceUrl || (urlsMatch ? websiteUrl : "")

  return (
    <Accordion.Item
      value={opp.id.toString()}
      className="group mt-10 border rounded-3xl border-gray-200 bg-white"
    >
      <Accordion.Trigger className="group w-full px-4">
        <div className="flex flex-col pt-3 pb-10 w-full">
          <div className="flex justify-between w-full pb-2">
            <input
              className="w-4 h-4"
              type="checkbox"
              onClick={(e) => e.stopPropagation()}
            />
            <ChevronDown className="w-6 h-6 text-gray-500 transition-transform duration-300 group-data-[state=open]:rotate-180" />
          </div>

          <div className="px-10 flex items-center gap-5">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-medium">
              {opp.company
                ? opp.company[0].toUpperCase()
                : opp.title
                  ? opp.title[0].toUpperCase()
                  : "J"}
            </div>
            <div className="flex flex-col items-start">
              <h2 className="font-semibold text-left">{opp.title}</h2>
              <div className="flex items-center gap-6 mt-2 text-xs text-gray-500">
                <div className="flex items-center gap-4">
                  <img
                    src={star}
                    alt=""
                    className="w-[19px] h-[19px] group-data-[state=open]:hidden"
                  />
                  <span className="bg-[#EEF2FF] text-[#083287] px-2 py-0.5 rounded-full font-bold">
                    {opp.match_score} Match
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <img
                    src={gear}
                    alt=""
                    className="w-[17px] h-[17px]"
                  />
                  <span className="font-semibold text-xs">{opp.company}</span>
                </div>
                <div className="flex items-center gap-2">
                  <img
                    src={location}
                    alt=""
                    className="w-[10px] h-[17px]"
                  />
                  <span className="font-semibold text-xs">{opp.location}</span>
                </div>
                <div className="flex items-center gap-2 group-data-[state=open]:hidden">
                  <img
                    src={date}
                    alt=""
                    className="w-[17px] h-[17px] "
                  />
                  <span className="font-semibold text-xs">
                    {new Date(opp.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Accordion.Trigger>

      <Accordion.Content className="bg-white border-b border-gray-200 rounded-4xl">
        <div className="flex flex-col lg:flex-row pl-10 pb-10 justify-around">
          <div className="">
            <div className="flex flex-col max-w-lg gap-3 pl-[78px]">
              <h1 className="font-bold text-xs text-[#727272]">RESUMEN</h1>
              <p className="text-xs">"{opp.description}"</p>
              <div className="flex flex-col gap-3 mt-6">
                <h1 className="font-bold text-xs text-[#727272]">DATOS</h1>
                <div className="flex gap-8 mt-2">
                  <span className="w-[88px] h-[88px] rounded-full border border-black"></span>
                  <span className="w-[88px] h-[88px] rounded-full border border-black"></span>
                  <span className="w-[88px] h-[88px] rounded-full border border-black"></span>
                  <span className="w-[88px] h-[88px] rounded-full border border-black"></span>
                </div>
              </div>
              <div className="flex items-center justify-between mt-10">
                <h2 className="text-[#727272] font-bold">
                  Contacta a este prospecto y abre <br /> la conversación:
                </h2>
                <button className="flex items-center gap-2 justify-center bg-[#00C5D0] hover:bg-cyan-400 transition font-semibold text-white w-[178px] h-[47px] rounded-full text-sm">
                  <img
                    src={contact}
                    alt=""
                    className=""
                  />
                  CONECTAR
                </button>
              </div>
            </div>

            <OpportunityNotes
              jobId={opp.id}
              mock={isMockOpp}
            />
          </div>

          <div className="lg:w-72 flex flex-col gap-3 pl-8 border-l border-gray-300 -mt-[90px]">
            <h4 className="text-xs text-[#727272] font-semibold mb-5">
              INFORMACION DE CONTACTO
            </h4>

            <div className="space-y-6 text-sm text-gray-700">
              <div className="flex items-center gap-3">
                <img
                  src={location}
                  alt=""
                  className="w-4.6 h-4.6"
                />
                <p className="text-sm">Dirección...</p>
              </div>
              <div className="flex items-center gap-3">
                <img
                  className="w-[16px] h-[17px]"
                  src={phone}
                  alt=""
                />
                <p className="text-sm">001 12345657890</p>
              </div>
              <div className="flex gap-3 items-center">
                <img
                  className="w-[17px] h-[12px]"
                  src={email}
                  alt=""
                />
                <p className="text-sm">empresa@empresa.com</p>
              </div>
              <div className="flex gap-3 items-center">
                <img
                  className="w-[17px] h-[17px]"
                  src={earth}
                  alt=""
                />
                <p className="text-sm">https://www.empresa.com</p>
              </div>
              <div className="flex gap-3 items-center">
                <img
                  className="w-[14px] h-[17px]"
                  src={people}
                  alt=""
                />
                <p className="text-sm">
                  Juan Carlos Pepe <br /> Director de Marketing
                </p>
              </div>
              {verFuenteUrl && (
                <button
                  type="button"
                  className="flex items-center gap-3 cursor-pointer w-full"
                  onClick={() => window.open(verFuenteUrl, "_blank")}
                  title={verFuenteUrl}
                >
                  <img
                    src={link}
                    alt=""
                  />
                  <span className="text-sm hover:text-blue-700">
                    Ver fuente original
                  </span>
                </button>
              )}
            </div>
          </div>
        </div>
      </Accordion.Content>
    </Accordion.Item>
  )
}

function urlsMatchNormalized(a: string, b: string): boolean {
  return normalizeUrlKey(a) === normalizeUrlKey(b)
}

function normalizeUrlKey(url: string): string {
  try {
    const parsed = new URL(url.startsWith("http") ? url : `https://${url}`)
    return `${parsed.hostname}${parsed.pathname}`
      .replace(/\/$/, "")
      .toLowerCase()
  } catch {
    return url
      .replace(/^https?:\/\//, "")
      .replace(/\/$/, "")
      .toLowerCase()
  }
}

export default OpportunityCard
