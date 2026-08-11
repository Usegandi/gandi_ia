import { ChevronLeft, ChevronRight } from "lucide-react"
import React from "react"
import { useNavigate } from "react-router-dom"

const MarketingPersonal: React.FC = () => {
  const navigate = useNavigate()

  const goTo = (path: string) => {
    navigate(path)
    window.scrollTo(0, 0)
  }

  return (
    <>
      {/* ── DESKTOP ── */}
      <section
        style={{
          background:
            "linear-gradient(to bottom, #C42DBE 0%, #7B2FBE 40%, #4A0080 70%, #083287 100%)",
          fontFamily: "'Albert Sans', sans-serif",
        }}
        className="hidden lg:block w-[1560px] h-[1294px] mx-auto px-8 py-16 md:py-24 overflow-hidden rounded-4xl mb-52 mt-20"
      >
        {/* SECCIÓN 1 */}
        <div className="mx-auto flex flex-col md:flex-row items-center gap-12 ml-16 -mt-12">
          <div className="flex-1 text-[#FFFFFF] mt-10">
            <p className="text-base font-extrabold tracking-widest uppercase mb-4 opacity-90">
              Marketing Personal
            </p>
            <h2 className="text-4xl md:text-5xl lg:text-[70px] font-normal leading-tight mb-12">
              Construye tu <br />
              marca y escala <br />
              tu negocio
            </h2>
            <p className="lg:text-base md:text-base leading-relaxed opacity-80 mb-24 w-[600px]">
              El módulo de{" "}
              <strong className="text-[#FFFFFF] font-bold">Marketing</strong>{" "}
              contempla una completa estrategia de{" "}
              <strong className="text-[#FFFFFF] font-bold">
                marca personal
              </strong>
              . En base a la data de tu perfil, se genera un "brand kit"
              mejorado con IA y un calendario automatizado de publicaciones. En
              niveles avanzados, incluye un{" "}
              <strong className="text-[#FFFFFF] font-bold">
                avatar interactivo
              </strong>
              , para realizar el{" "}
              <em
                className="font-['Albert_Sans'] italic not-italic font-thin"
                style={{
                  fontStyle: "italic",
                  fontFamily: "'Albert Sans', sans-serif",
                }}
              >
                screening
              </em>{" "}
              inicial de clientes.
            </p>
            <div className="rounded-4xl p-6 bg-[#B616C2] w-[562px]">
              <ul className="space-y-3">
                {[
                  "Asistencia para la elaboración de contenidos (Inbound).",
                  "Agenda automática de Redes Sociales y publicaciones.",
                  "Avatar asincrónico con capacidades de traducción y localización.",
                  "Integraciones con ecosistema financiero y de CRM.",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-base text-[#FFFFFF] font-medium"
                  >
                    <span className="mt-2 w-[9px] h-[9px] rounded-full flex-shrink-0 bg-white" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex-1 flex justify-center md:justify-end">
            <div className="relative w-[660px] max-w-[660px]">
              <img
                src="/assets/solutionsc/girl.png"
                alt="Construye tu marca personal"
                className="w-full h-auto aspect-square rounded-3xl object-cover shadow-2xl -ml-16 mt-14"
              />
            </div>
          </div>
        </div>

        {/* SECCIÓN 2 */}
        <div className="mx-auto mt-36">
          <div className="h-px mb-16 bg-[#B616C2] w-[1420px] ml-3" />
          <div className="flex flex-col md:flex-row items-start gap-12 ml-16">
            <div className="flex-1 text-[#FFFFFF] mt-7">
              <p className="text-2xl font-bold mb-1 text-[#B616C2]">
                GANDI AGENCY
              </p>
              <p className="text-sm font-medium mb-4">Nivel Pro</p>
              <p className="text-base md:text-lg lg:text-xl font-normal !leading-[1.2] w-[400px]">
                Dirigido al profesional premium que opera como estudio
                unipersonal o agencia, con salida al mercado y capacidades
                empresariales.
              </p>
            </div>
            <div className="flex-1 text-[#FFFFFF] mt-7 -ml-16">
              <h3 className="text-xl md:text-2xl font-semibold mb-3 lg:text-2xl">
                Habla con un especialista
              </h3>
              <p className="text-sm opacity-80 mb-6 font-normal w-[450px]">
                Averigua sobre los alcances y beneficios de este nivel superior.
                Déjanos tus datos y un especialista se pondrá en contacto
                contigo para explicarte los detalles y aclarar todas las dudas.
              </p>
              <button
                className="h-12 w-[241px] mt-2 rounded-full text-[#FFFFFF] text-sm font-bold tracking-widest uppercase transition-opacity duration-200 hover:opacity-80"
                style={{
                  backgroundColor: "#B616C2",
                  color: "white",
                  border: "none",
                }}
              >
                Quiero una consulta
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── MOBILE ── */}
      <div className="block lg:hidden mt-8 mb-16">
        {/* Sección 1 */}
        <div
          className="mx-4 rounded-[24px] overflow-hidden pb-8"
          style={{
            background:
              "linear-gradient(to bottom, #C42DBE 0%, #7B2FBE 40%, #4A0080 70%, #083287 100%)",
          }}
        >
          {/* Imagen mobile — reemplaza la ruta */}
          <img
            src="/assets/solutionsc/girl-mobile.png"
            alt="Construye tu marca personal"
            className="w-full h-[356px] object-contain mt-10"
          />

          <div className="flex flex-col gap-4 px-6 pt-6">
            <span className="text-white text-[14px] font-extrabold uppercase tracking-[0.1em]">
              Marketing Personal
            </span>
            <h2 className="text-white text-[36px] font-normal leading-[1.1]">
              Construye tu marca y escala tu negocio
            </h2>
            <p className="text-white text-[16px] leading-[1.6] opacity-90">
              El módulo de <strong>Marketing</strong> contempla una completa
              estrategia de <strong>marca personal</strong>. En base a la data
              de tu perfil, se genera un "brand kit" mejorado con IA y un
              calendario automatizado de publicaciones. En niveles avanzados,
              incluye un <strong>avatar interactivo</strong>, para realizar el{" "}
              <em>screening</em> inicial de clientes.
            </p>
            <ul className="flex flex-col gap-3 mt-2 bg-[#B616C2] rounded-[20px] px-5 py-5">
              {[
                "Asistencia para la elaboración de contenidos (Inbound).",
                "Agenda automática de Redes Sociales y publicaciones.",
                "Avatar con capacidades avanzadas de traducción y localización.",
                "Integraciones con ecosistema financiero y de CRM.",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-white text-[15px] leading-[1.4]"
                >
                  <span className="mt-1 w-[9px] h-[9px] rounded-full bg-white shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Separador blanco */}
        <div className="h-[3px] bg-white mx-4 my-1" />

        {/* Sección 2 — CTA */}
        <div
          className="mx-4 rounded-[24px] pb-8 px-6 pt-8 flex flex-col gap-4 text-center items-center"
          style={{ background: "#083287" }}
        >
          <span className="text-[#B616C2] text-[24px] font-bold">
            GANDI AGENCY
          </span>
          <span className="text-[#C8C8C8] text-[14px] font-medium">
            Nivel Pro
          </span>
          <p className="text-white text-[18px] leading-[1.5] font-normal">
            Dirigido al profesional premium que opera como estudio unipersonal o
            busca transicionar a agencia, con salida al mercado y capacidades
            empresariales.
          </p>
          <h3 className="text-white text-[24px] font-semibold mt-2">
            Habla con un especialista
          </h3>
          <p className="text-white text-[16px] leading-[1.5] opacity-80">
            Averigua sobre los alcances y beneficios de este nivel superior.
            Déjanos tus datos y un especialista se pondrá en contacto contigo
            para explicarte los detalles y aclarar todas las dudas.
          </p>
          <button
            className="w-full text-[13px] rounded-full mt-2 h-12 font-bold uppercase tracking-widest hover:opacity-80"
            style={{ backgroundColor: "#B616C2", color: "white" }}
          >
            QUIERO CONSULTAR
          </button>
        </div>

        {/* Navegación mobile */}
        <div className="flex justify-between px-6 mt-8">
          <button
            onClick={() => goTo("/solutions")}
            className="text-[#009AD0] text-[13px] font-medium flex items-center gap-1 hover:opacity-80"
          >
            <ChevronLeft
              size={15}
              strokeWidth={2}
            />{" "}
            IR A LAUNCHPAD
          </button>
          <button
            onClick={() => goTo("/solutions-b")}
            className="text-[#628EE6] text-[13px] font-medium flex items-center gap-1 hover:opacity-80"
          >
            IR A PROFESSIONAL{" "}
            <ChevronRight
              size={15}
              strokeWidth={2}
            />
          </button>
        </div>
      </div>

      {/* Navegación desktop */}
      <div className="hidden lg:flex w-[1560px] mx-auto justify-between">
        <button
          onClick={() => goTo("/solutions")}
          className="relative -top-48 text-[#009AD0] text-base font-medium flex items-center gap-1 hover:opacity-80"
        >
          <ChevronLeft
            className="-mt-1 relative left-1"
            size={17}
            strokeWidth={2}
          />{" "}
          IR A LAUNCHPAD
        </button>
        <button
          onClick={() => goTo("/solutions-b")}
          className="relative -top-48 text-[#628EE6] text-base font-medium flex items-center gap-1 hover:opacity-80"
        >
          IR A PROFESSIONAL{" "}
          <ChevronRight
            className="-mt-1 relative right-1"
            size={17}
            strokeWidth={2}
          />
        </button>
      </div>
    </>
  )
}

export default MarketingPersonal
