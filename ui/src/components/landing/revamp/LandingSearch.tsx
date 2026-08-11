import React from "react"
import "../../../styles/landing.css"

const LandingSearch: React.FC = () => {
  return (
    <section className="w-full py-12 lg:py-[150px] bg-white flex flex-col items-center">
      <div className="container mx-auto px-6 lg:px-24 flex flex-col items-center gap-10 lg:gap-16 mt-6 lg:mt-14">
        {/* ── TEXT BLOCK ── */}
        <div className="text-center flex flex-col gap-4 lg:gap-8 w-full lg:max-w-[895px]">
          <h2 className="leading-[1.1]">
            <span className="text-[#083287] text-[34px] lg:text-[54px] font-[300]">
              Encuentra tu
              <br className="lg:hidden" />{" "}
            </span>
            <span className="text-[#083287] text-[34px] lg:text-[54px] font-[800]">
              próximo cliente
            </span>
          </h2>
          <p className="text-[#727272] text-[15px] lg:text-[20px] font-[400] leading-[1.4]">
            GANDI Engine explora Google Maps, LinkedIn y otras importantes bases
            de datos, detecta y selecciona empresas de tu interés, para que
            puedas contactarlas desde tu propio panel de control.
          </p>
        </div>

        {/* ── IMAGE — desktop ── */}
        <div className="hidden lg:block w-[1500px] max-w-[1561px]">
          <img
            src="/assets/landing/customer-map.png"
            alt="Search Engine Preview"
            className="w-full h-auto rounded-[34px] shadow-lg"
          />
        </div>

        {/* ── IMAGE — mobile ── */}
        <div className="flex lg:hidden w-screen -mx-6">
          <img
            src="/assets/landing/customer-map-mobile.png"
            alt="Search Engine Preview"
            className="w-full h-auto  shadow-lg"
          />
        </div>
      </div>
    </section>
  )
}

export default LandingSearch
