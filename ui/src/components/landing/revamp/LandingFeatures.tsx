import React from "react"
import "../../../styles/landing.css"

const LandingFeatures: React.FC = () => {
  return (
    <section
      id="soluciones"
      className="w-full py-12 lg:py-[150px] bg-white flex flex-col items-center mt-10 lg:mt-0"
    >
      <div className="container mx-auto px-6 lg:px-24 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-20">
        {/* ── VISUAL MOCKUP SIDE ── */}
        <div className="relative w-full lg:w-[600px] h-[320px] lg:h-[600px] flex-shrink-0">
          <img
            src="/assets/landing/prospeccion.png"
            alt="Lead Generation"
            className="absolute inset-0 w-full h-full object-cover object-center rounded-[20px] lg:rounded-[34px] lg:mt-9 lg:-ml-24 shadow-[0_4px_18px_2px_rgba(0,0,0,0.25)] scale-[0.95] lg:scale-[1]"
          />

          {/* Tarjeta flotante - Usuario */}
          <img
            src="/assets/landing/flotant-user.png"
            alt="Marina Franchini"
            className="absolute bottom-[80px] ml-4 lg:right-auto lg:bottom-[110px] lg:-ml-[120px] w-[160px] lg:w-[200px] h-auto drop-shadow-xl animate-float"
          />

          {/* Tarjeta flotante - Estado */}
          <img
            src="/assets/landing/flotant-state.png"
            alt="Estado"
            className="absolute bottom-[10px] -left-0 lg:bottom-[10px] lg:-ml-36 w-[180px] lg:w-[230px] drop-shadow-xl animate-float [animation-delay:1.5s]"
          />
        </div>

        {/* ── CONTENT SIDE ── */}
        <div className="flex flex-col gap-6 lg:gap-8 w-full lg:max-w-[780px] ml-0 lg:ml-16 lg:mt-9">
          <div className="flex flex-col gap-2">
            <span className="text-[#083287] text-[13px] lg:text-[16px] font-[700] uppercase">
              Prospección inteligente
            </span>
            <h2 className="leading-[1.1]">
              <span className="lg:text-[#083287] text-[#000000] text-[34px] lg:text-[54px] font-[300]">
                Menos búsqueda,{" "}
              </span>
              <span className="text-[#083287] text-[34px] lg:text-[54px] font-[800] block">
                más cierres
              </span>
            </h2>
          </div>

          <p className="text-[#727272] text-[15px] lg:text-[20px] font-[400] leading-[1.4] lg:max-w-[678px]">
            Tu pasaporte a la autonomía real. Automatizamos la tediosa búsqueda
            de leads para que te enfoques en lo que verdaderamente importa: tu
            libertad y tus ingresos.
          </p>

          <div className="flex flex-col gap-5 lg:gap-6 mt-2 lg:mt-4">
            {[
              {
                title: "Detección de oportunidades",
                desc: "Analizamos el mercado y sólo te entregamos contactos que cumplen tus estándares.",
              },
              {
                title: "Asistencia de prospectos",
                desc: "No pierdas tiempo negociando, te preparamos el camino para cerrar más rápido.",
              },
              {
                title: "Gestión simplificada",
                desc: "Herramientas integradas para administrar tu negocio sin complicaciones.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-start gap-4 lg:gap-6"
              >
                <div className="w-[30px] h-[30px] lg:w-[47px] lg:h-[44px] flex-shrink-0 flex items-center justify-center bg-[#F5F5F5] rounded-full border border-[#00C5D0]">
                  <div className="w-[7px] h-[7px] lg:w-[9px] lg:h-[9px] bg-[#083287] rounded-full" />
                </div>
                <div>
                  <h4 className="lg:text-[#083287] text-[#000000] text-[14px] lg:text-[17px] font-[800] uppercase leading-tight">
                    {item.title}
                  </h4>
                  <p className="lg:text-[#083287] text-[#000000] text-[14px] lg:text-[17px] font-[400] leading-tight mt-1">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default LandingFeatures
