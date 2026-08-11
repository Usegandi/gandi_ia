import React from "react"
import "../../../styles/landing.css"
import { Link } from "react-router-dom"

const LandingSteps: React.FC = () => {
  return (
    <section className=" w-full py-12 lg:py-[150px] bg-white flex flex-col items-center">
      <div className="container mx-auto px-6 lg:px-24 flex flex-col items-center gap-10 lg:gap-20 mt-0 lg:-mt-40">
        {/* ── STEP CARDS ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 lg:gap-12 w-full lg:max-w-[1200px] relative">
          {/* Connecting Lines — desktop only */}
          <div className="hidden md:block absolute top-[2px] left-1/3 w-[1px] h-[120px] md:h-[180px] lg:h-[250px] bg-[#00C5D0] opacity-40" />
          <div className="hidden md:block absolute top-[2px] left-2/3 w-[1px] h-[120px] md:h-[180px] lg:h-[250px] bg-[#00C5D0] opacity-40" />

          {[
            {
              num: "1",
              border: "border-white",
              title: "Carga tu perfil con ayuda de IA",
              desc: "Completa tus datos para que el sistema te reconozca y ajuste tus preferencias laborales y tus habilidades personales.",
            },
            {
              num: "2",
              border: "border-white",
              title: "Agrega tus roles de trabajo",
              desc: "Si sueles trabajar en diferentes roles (ej.: diseñador, ilustrador), puedes cargarlos por separado para enfocar mejor las pesquisas.",
            },
            {
              num: "3",
              border: "border-[#00C5D0]",
              title: "Planifica tu plan de prospección",
              desc: "Indícale qué tipo de empresas te interesan, qué hacen y dónde están y GANDI comenzará a rastrearlas en automático. ¡Ponlo a andar!",
            },
          ].map((step) => (
            <div
              key={step.num}
              className="flex flex-col items-center"
            >
              {/* Número — mobile only */}
              <div className="flex flex-col items-center md:hidden mt-6">
                <div
                  className={`w-[47px] h-[47px] bg-[#083287] rounded-full border ${step.border} flex items-center justify-center text-white text-[20px] font-[700] z-10`}
                >
                  {step.num}
                </div>
              </div>

              {/* Contenido — todos los steps tienen border-b en mobile */}
              <div className="flex flex-col items-center text-center gap-4 lg:gap-6 w-full px-4 lg:px-0 pb-6 lg:pb-0 border-b-2 border-[#00C5D0]/30 md:border-none mb-2 md:mb-0">
                {/* Número — desktop only */}
                <div
                  className={`hidden md:flex w-[47px] h-[44.91px] bg-[#083287] rounded-full border ${step.border} items-center justify-center text-white text-[20px] font-[700] z-10`}
                >
                  {step.num}
                </div>

                <div className="flex flex-col gap-3 lg:gap-4 pt-6">
                  <h3 className="text-[#083287] text-[18px] lg:text-[24px] font-[700] leading-[1.2]">
                    {step.title}
                  </h3>
                  <p className="text-[#727272] text-[14px] lg:text-[18px] font-[400] leading-[1.4] lg:leading-[1.2]">
                    {step.desc}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 lg:mt-12">
          <Link
            to="/register"
            className="btn-premium px-12 py-4"
          >
            INICIA TU BÚSQUEDA
          </Link>
        </div>
      </div>
    </section>
  )
}

export default LandingSteps
