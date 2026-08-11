import React from "react"

const SolutionsHero: React.FC = () => {
  return (
    <section className="flex flex-col lg:flex-row items-center justify-between px-[6%] lg:px-[10%] py-10 lg:py-20 gap-12">
      {/* Left: Text content */}
      <div className="flex flex-col gap-5 mt-16 lg:mt-28">
        <span className="lg:text-[#009AD0] text-[#00C5D0] text-[20px] lg:text-2xl font-bold uppercase tracking-[0.1em]">
          GANDI LAUNCHPAD
        </span>

        <h1 className="text-[#000000] text-[34px] lg:text-[54px] font-light leading-[1.0] mt-4 lg:mt-11">
          Soluciones integradas de IA <br className="hidden lg:block" />
          <strong className="font-extrabold text-[#083287] text-[34px] lg:text-[54px]">
            para una búsqueda de <br className="hidden lg:block" />
            clientes inteligente
          </strong>
        </h1>

        <p className="hidden lg:block text-[#727272] text-[14px] leading-[1.1] font-normal text-xl mt-5">
          La infraestructura tecnológica de{" "}
          <strong className="text-[#727272] font-bold text-xl">
            GANDI Engine
          </strong>{" "}
          funciona como <br /> un sistema operativo que transforma tu gestión
          independiente en <br />
          un completo plan de negocio, productivo y escalable.
        </p>
      </div>

      {/* Right: Diagram image — hidden on mobile */}
      <div className="hidden lg:flex flex-1 justify-center self-end">
        <img
          src="/assets/solutions/system-solutions.png"
          alt="GANDI Sistema Operativo - diagrama de soluciones integradas"
          className="w-[636px] h-[552px] translate-y-14 ml-48"
        />
      </div>
    </section>
  )
}

export default SolutionsHero
