import React from "react"
import "../../../styles/landing.css"

const LandingOS: React.FC = () => {
  return (
    <section className="w-full relative overflow-hidden bg-[#083287] flex flex-col items-center">
      <div className="container mx-auto px-6 lg:px-24 flex flex-col items-center gap-8 lg:gap-12 z-10 mt-16 lg:mt-48">
        {/* ── TEXT BLOCK ── */}
        <div className="text-center flex flex-col gap-4 lg:gap-6 lg:max-w-[895px] z-10">
          <div className="max-w-[280px] lg:max-w-none mx-auto">
            <h2 className="leading-[1.1]">
              <span className="text-white text-[34px] lg:text-[54px] font-[300]">
                Un
                <br className="lg:hidden" /> sistema operativo
                <br className="hidden lg:block" />
              </span>
              <span className="text-[#F5F5F5] text-[34px] lg:text-[54px] font-bold">
                {" "}
                para todas tus operaciones
              </span>
            </h2>
          </div>

          <div className="flex flex-col gap-2">
            <div className="max-w-[330px] lg:max-w-none mx-auto">
              <p className="text-white text-[15px] lg:text-[20px] font-[400] leading-[1.4] mt-2 lg:mt-8">
                El Sistema Operativo de GANDI se compone de 6 módulos
                funcionales que resuelven todas las necesidades de
                funcionamiento de los profesionales independientes.
              </p>
            </div>
            <a
              href="/solutions"
              className="text-[#00C5D0] text-[15px] lg:text-[16px] font-[600] underline hover:text-white transition-colors -mt-2 lg:mt-0"
            >
              (Leer más)
            </a>
          </div>
        </div>

        {/* ── DIAGRAM — desktop ── */}
        <div className="hidden lg:flex relative w-full justify-center items-center -mt-48 h-[1150px] overflow-hidden">
          <img
            src="/assets/landing/background.svg"
            alt="Background"
            className="w-full scale-[1.3] h-auto mt-8"
          />
          <img
            src="/assets/landing/operating-system.png"
            alt="Gandi Operating System"
            className="absolute w-[75%] h-auto -mt-24"
          />
        </div>

        {/* ── DIAGRAM — mobile (imagen específica mobile) ── */}
        <div className="relative flex lg:hidden w-full justify-center items-center pb-12 overflow-hidden">
          <img
            src="/assets/landing/background.svg"
            alt="Background"
            className="absolute w-full h-auto scale-[1.6] top-0 left-1/2 -translate-x-1/2"
          />
          <img
            src="/assets/landing/operating-system-mobile.png"
            alt="Gandi Operating System"
            className="relative w-full h-auto z-10"
          />
        </div>
      </div>
    </section>
  )
}

export default LandingOS
