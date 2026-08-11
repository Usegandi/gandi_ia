import React from "react"
import "../../../styles/landing.css"
import { Link } from "react-router-dom"

const LandingPredictiveTech: React.FC = () => {
  return (
    <section className="w-full py-12 lg:py-[150px] bg-white  mt-10 lg:mt-0">
      <div className="container mx-auto px-6 lg:px-24 flex flex-col lg:flex-row items-center gap-10 lg:gap-20">
        {/* ── IMAGE SIDE ── */}
        <div className="relative w-full lg:w-[700px] flex-shrink-0 ml-0 lg:-ml-28">
          <img
            src="/assets/landing/landing-men.png"
            alt="Predictive Technology"
            className="w-full h-auto object-cover rounded-[20px] lg:rounded-[34px]"
          />
          <img
            src="/assets/landing/flotant-men.png"
            alt="Overlay Data"
            className="absolute animate-float -mt-[410px] left-[490px] w-[162px] h-[420px] object-cover rounded-[48px] hidden md:block"
          />
        </div>

        {/* ── CONTENT SIDE ── */}
        <div className="flex flex-col gap-6 lg:gap-8 w-full lg:max-w-[675px] ml-0 lg:ml-20">
          <div className="flex flex-col gap-2">
            <span className="text-[#083287] text-[13px] lg:text-[16px] font-[700] uppercase">
              tecnología predictiva
            </span>
            <h2 className="leading-[1.1]">
              <span className="text-[#083287] text-[34px] lg:text-[54px] font-[300]">
                Investigación basada
                <br />
              </span>
              <span className="text-[#083287] text-[34px] lg:text-[54px] font-[800]">
                en resultados
              </span>
            </h2>
          </div>

          <p className="text-[#727272] text-[15px] lg:text-[20px] font-[400] leading-[1.4]">
            Nuestro motor de búsqueda inteligente no sólo indaga palabras clave,
            entiende el contexto de los proyectos y los vincula con tu expertise
            único para facilitar cierres exitosos.
          </p>

          {/* Cards — columna en mobile, fila en desktop */}
          <div className="flex flex-col lg:flex-row gap-5 lg:gap-6 mt-2 lg:mt-4">
            {[
              {
                title: "Multiconector",
                desc: "Todas las fuentes de datos relevantes unificadas en un sólo panel de control.",
                icon: (
                  <img
                    src="/assets/landing/frame2.png"
                    alt="Multiconector"
                    className="w-12 h-12 lg:w-14 lg:h-14 object-contain"
                  />
                ),
              },
              {
                title: "Algoritmo de Match",
                desc: "GANDI aprende de tus selecciones para ser cada día mas preciso.",
                icon: (
                  <img
                    src="/assets/landing/frame1.png"
                    alt="Algoritmo de Match"
                    className="w-12 h-12 lg:w-14 lg:h-14 object-contain"
                  />
                ),
              },
            ].map((item) => (
              <div
                key={item.title}
                className="bg-[#FEFEFE] border max-w-[360px] lg:max-w-none border-[#F5F5F5] rounded-[20px] lg:rounded-[24px] p-5 lg:p-6 w-full lg:min-w-[340px] lg:w-96 shadow-[2px_4px_5px_3px_#F5F5F5] flex flex-col gap-3"
              >
                {item.icon}
                <h4 className="text-[#083287] text-[15px] lg:text-[18px] font-[800] uppercase">
                  {item.title}
                </h4>
                <p className="text-[#083287] text-[14px] lg:text-[16px] font-[400] leading-[1.2]">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-4 lg:mt-8 flex justify-center lg:justify-start">
            <Link
              to="/register"
              className="btn-premium px-12 py-4"
            >
              COMIENZA HOY
            </Link>
          </div>
        </div>
      </div>
    </section>
  )
}

export default LandingPredictiveTech
