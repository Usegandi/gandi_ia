import React from "react"

const LandingFunnel: React.FC = () => {
  return (
    <section className="w-full py-12 lg:py-[150px] bg-[linear-gradient(160deg,#3A63B5_0%,#2B4FA3_30%,#083287_80%)] flex items-center">
      <div className="container mx-auto px-6 lg:px-24 flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-16 mt-8 lg:mt-16">
        {/* ── CONTENT SIDE ── */}
        <div className="flex flex-col gap-5 lg:gap-8 w-full lg:max-w-[480px] ml-0 lg:-ml-24">
          <span className="text-[#D9D9D9] text-[13px] font-[700] uppercase tracking-[2px]">
            Automatización del negocio
          </span>

          <h2 className="leading-[1.1]">
            <span className="text-white text-[34px] lg:text-[54px] font-[300]">
              Tu propio
              <br />
            </span>
            <span className="text-white text-[34px] lg:text-[54px] font-bold">
              embudo de ventas
            </span>
          </h2>

          <p className="text-white text-[15px] lg:text-[19px] font-[400] leading-[1.5]">
            Cuéntale lo que necesitas: GANDI rastrea clientes, califica los
            prospectos, construye una estrategia personalizada en base a tu
            perfil optimizado con IA y te ayuda con asistencia automatizada de
            presupuestos y contratos.
          </p>

          <div className="flex flex-col gap-5 lg:gap-6 mt-2 lg:mt-3">
            {[
              { num: "1", bg: "#083287" },
              { num: "2", bg: "rgba(182, 22, 194, 0.5)" },
              { num: "3", bg: "rgba(234, 27, 21, 0.5)" },
            ].map((item, index) => (
              <div
                key={item.num}
                className="flex items-start gap-5 lg:gap-7"
              >
                <div
                  className="w-10 h-10 lg:w-14 lg:h-14 rounded-full flex items-center justify-center flex-shrink-0 border border-[#00C5D0] -mt-1 lg:-mt-2"
                  style={{ backgroundColor: item.bg }}
                >
                  <span className="text-[#00C5D0] text-[14px] lg:text-[16px] font-[800]">
                    {item.num}
                  </span>
                </div>
                <div>
                  <h4 className="text-white text-[14px] lg:text-[16px] font-extrabold uppercase tracking-wider">
                    {
                      [
                        "Captura automática",
                        "Selección de prospectos",
                        "Nutrición con IA",
                      ][index]
                    }
                  </h4>
                  <p className="text-white text-[13px] lg:text-[14px] font-[200] lg:whitespace-nowrap">
                    {
                      [
                        "GANDI detecta oportunidades en tiempo real a través de múltiples canales.",
                        "Califica y optimiza los prospectos y prepara la mejor estrategia de vinculación.",
                        "Te asiste en el contacto, cierre y administración del proyecto.",
                      ][index]
                    }
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── FUNNEL VISUAL ── */}
        <div className="relative w-full lg:w-[650px] flex-shrink-0">
          <img
            src="/assets/landing/graphic-funnel.png"
            alt="Embudo de ventas"
            className="w-full object-contain ml-0 lg:ml-28"
          />
        </div>
      </div>
    </section>
  )
}

export default LandingFunnel
