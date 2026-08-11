import React from "react"

const features = [
  {
    title: "Más que una herramienta, | una evolución",
    description:
      "Proponemos una nueva opción frente a los marketplace de trabajo temporal (como Upwork o Fiverr) que te devuelve el control de tu clientela y el 100% de tu margen de ganancia.",
  },
  {
    title: "Sin comisiones costosas ni intervención en tus ingresos",
    description:
      "Al operar bajo un modelo de suscripción fija, eliminamos las comisiones de intermediación, asegurándote el total manejo de lo que facturas.",
  },
  {
    title: "Devuelve a tu tiempo el valor que realmente tiene",
    description:
      "GANDI se encarga de las tareas pesadas (y no facturables) –como prospección y administración–, para que ese tiempo lo dediques a tu trabajo y a tu vida.",
  },
]

const Gandigrowth: React.FC = () => {
  return (
    <section
      className="w-full lg:w-[1560px] mx-auto px-6 lg:px-8 py-12 lg:py-24"
      style={{ fontFamily: "'Albert Sans', sans-serif" }}
    >
      {/* Title */}
      <h2 className="text-[28px] lg:text-[54px] text-center text-[#000000] mb-10 lg:mb-16 font-light leading-[1.1]">
        GANDI acompaña{" "}
        <strong className="font-extrabold text-[#083287]">
          tu crecimiento
        </strong>
      </h2>

      {/* Features */}
      <div className="w-full lg:w-[1500px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-20">
        {features.map((feature, i) => (
          <div
            key={i}
            className="flex flex-col items-center lg:items-start text-center lg:text-left"
          >
            {/* Icon dot */}
            <div className="flex flex-col lg:flex-row items-center lg:items-start gap-3 mb-4 w-full">
              <div
                className="w-10 h-10 lg:w-12 lg:h-12 rounded-full border bg-[#f5f5f5] flex items-center justify-center flex-shrink-0"
                style={{ borderColor: "#00c5d0" }}
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ backgroundColor: "#083287" }}
                />
              </div>
              <h3 className="text-[18px] lg:text-2xl font-bold text-[#083287] leading-snug mt-2 lg:mt-0">
                {feature.title.split("|").map((line, idx, arr) => (
                  <React.Fragment key={idx}>
                    {line}
                    {idx < arr.length - 1 && <br />}
                  </React.Fragment>
                ))}
              </h3>
            </div>

            <p className="text-[14px] lg:text-base lg:text-[#727272] font-light opacity-100">
              {feature.description}
            </p>

            {/* Separador mobile entre items */}
            {i < features.length - 1 && (
              <div className="block lg:hidden w-full border-b border-gray-200 mt-8" />
            )}
          </div>
        ))}
      </div>
    </section>
  )
}

export default Gandigrowth
