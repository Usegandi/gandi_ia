import React from "react"
import "../../../styles/landing.css"

const LandingFooter: React.FC = () => {
  return (
    <footer className="w-full bg-[linear-gradient(180deg,#FBF9F9_0%,#BCBBBB_100%)]">
      {/* ── DESKTOP ── */}
      <div className="hidden lg:block min-h-[412px] pt-[80px] pb-[40px] px-[10%]">
        <div className="container mx-auto grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-[#083287] pb-12 mb-8">
          <div className="md:col-span-1 flex flex-col gap-6">
            <img
              src="/assets/landing/logo-footer.png"
              alt="GANDI"
              className="h-12 w-auto object-contain object-left"
            />
            <span className="text-[#083287] text-[15px] font-extrabold uppercase -mt-3">
              FREELANCE AI ENGINE
            </span>
            <p className="text-[#083287] text-[15px] font-[400] leading-[1.5] w-[290px]">
              La herramienta imprescindible para el profesional moderno.
              <br />
              Automatiza tu flujo de trabajo y enfócate en lo que amas.
            </p>
          </div>
          <div className="hidden md:block"></div>
          <div className="flex flex-col gap-4 ml-[444px]">
            <h4 className="text-[#083287] text-[15px] font-[700] uppercase">
              PRODUCTO
            </h4>
            <ul className="flex flex-col gap-3">
              <li>
                <a
                  href="#"
                  className="text-[#083287] text-[15px] font-[300] hover:font-[500] transition-all"
                >
                  Plataforma
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#083287] text-[15px] font-[300] hover:font-[500] transition-all"
                >
                  Sistema Operativo
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#083287] text-[15px] font-[300] hover:font-[500] transition-all"
                >
                  Seguridad
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#083287] text-[15px] font-[300] hover:font-[500] transition-all"
                >
                  Precios
                </a>
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-4 ml-56">
            <h4 className="text-[#083287] text-[15px] font-[700] uppercase">
              COMUNIDAD
            </h4>
            <ul className="flex flex-col gap-3">
              <li>
                <a
                  href="#"
                  className="text-[#083287] text-[15px] font-[300] hover:font-[500] transition-all"
                >
                  Discord
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#083287] text-[15px] font-[300] hover:font-[500] transition-all"
                >
                  Twitter
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#083287] text-[15px] font-[300] hover:font-[500] transition-all"
                >
                  LinkedIn
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#083287] text-[15px] font-[300] hover:font-[500] transition-all"
                >
                  Contacto
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <p className="text-[#727272] text-[15px] font-[400]">
            Copyrigth © 2026 Gandi Engine.
          </p>
          <p className="text-[#083287] text-[16px] font-[700] italic">
            Hecho para gente que ama su libertad.{" "}
            <span className="not-italic">💚</span>
          </p>
          <div className="flex items-center gap-8">
            <a
              href="#"
              className="text-[#727272] text-[15px] font-[400] hover:text-[#083287]"
            >
              Términos de uso
            </a>
            <a
              href="#"
              className="text-[#727272] text-[15px] font-[400] hover:text-[#083287]"
            >
              Políticas de privacidad
            </a>
          </div>
        </div>
      </div>

      {/* ── MOBILE ── */}
      <div className="block lg:hidden pt-10 px-6 pb-0 bg-[#FBF9F9]">
        {/* Logo + tagline + descripción */}
        <div className="flex flex-col gap-3 mb-8">
          <img
            src="/assets/landing/logo-footer.png"
            alt="GANDI"
            className="h-12 w-auto object-contain object-left"
          />
          <span className="text-[#083287] text-[15px] font-extrabold uppercase">
            FREELANCE AI ENGINE
          </span>
          <p className="text-[#000000] text-[16px] font-[400] leading-[1.3] w-[350px]">
            La herramienta imprescindible para el profesional moderno.
            Automatiza tu flujo de trabajo y te enfoca en lo que amas.
          </p>
        </div>

        {/* PRODUCTO + COMUNIDAD en dos columnas */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div className="flex flex-col gap-3">
            <h4 className="text-[#083287] text-[15px] font-bold uppercase">
              PRODUCTO
            </h4>
            <ul className="flex flex-col gap-3">
              <li>
                <a
                  href="#"
                  className="text-[#000000] text-[15px] font-[300]"
                >
                  Sistema Operativo
                </a>
              </li>
              <li>
                <a
                  href="#"
                 className="text-[#000000] text-[15px] font-[300]"
                >
                  Plataforma
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#000000] text-[15px] font-[300]"
                >
                  Precios
                </a>
              </li>
            </ul>
          </div>
          <div className="flex flex-col gap-3">
            <h4 className="text-[#083287] text-[15px] font-bold uppercase">
              COMUNIDAD
            </h4>
            <ul className="flex flex-col gap-3">
              <li>
                <a
                  href="#"
                  className="text-[#000000] text-[15px] font-[300]"
                >
                  Discord
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#000000] text-[15px] font-[300]"
                >
                  Twitter
                </a>
              </li>
              <li>
                <a
                  href="#"
                  className="text-[#000000] text-[15px] font-[300]"
                >
                  LinkedIn
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Separador */}
        <div className="border-t border-[#083287] mb-6" />

        {/* Copyright + términos */}
        <div className="flex flex-col gap-6 mb-0 pb-8">
          <p className="text-[#000000] text-[15px] font-[400]">
            Copyrigth © 2026 Gandi Engine.
          </p>
          <div className="flex gap-6">
            <a
              href="#"
              className="text-[#000000] text-[15px] font-[400]"
            >
              Términos de uso
            </a>
            <a
              href="#"
              className="text-[#000000] text-[15px] font-[400]"
            >
              Políticas de privacidad
            </a>
          </div>
        </div>
      </div>

      {/* Barra azul — mobile only */}
      <div className=" lg:hidden w-full h-[86px] bg-[#083287] py-5 px-6 text-center flex items-center justify-center">
        <p className="text-white text-[15px] font-[700] italic">
          Hecho para gente que ama su libertad.{" "}
          <span className="not-italic">💚</span>
        </p>
      </div>
    </footer>
  )
}

export default LandingFooter
