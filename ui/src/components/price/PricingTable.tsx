import React, { useState } from "react"

const PricingTable: React.FC = () => {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <>
      {/* ── DESKTOP ── */}
      <section
        className="hidden lg:block w-[1560px] mx-auto px-8 py-16 md:py-24 bg-white"
        style={{ fontFamily: "'Albert Sans', sans-serif" }}
      >
        <div className="w-[1350px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-12">
          {/* COLUMNA 1: LAUNCHPAD */}
          <div className="pb-12 relative">
            {/* Línea separadora posicionable */}
            <div className="hidden md:block absolute -right-[14px] top-0 w-[1px] h-full bg-[#C8C8C8]" />
            <p
              className="text-2xl font-bold mb-2"
              style={{ color: "#00C5D0" }}
            >
              GANDI LAUNCHPAD
            </p>
            <p className="text-base font-medium text-[#000000] mb-3">Inicial</p>
            <p className="text-sm text-[#000000] mb-6 font-light min-h-[90px] w-[370px]">
              El punto de entrada al sistema GANDI. Explora la solución para
              conectar tu talento con prospectos interesantes.
            </p>
            <div className="flex items-end gap-2 mb-1 -mt-[30px]">
              <span className="text-[32px] text-[#000000] translate-y-1">US$</span>
              <span className="text-5xl font-normal text-[#000000]">15</span>
              <span className="text-[13px] text-[#000000] mb-2 font-light">
                Por mes, en un pago anual
                <br />
                (pago mensual US$ 18)
              </span>
            </div>
            <button
              className="w-[394px] h-12 rounded-full text-sm font-bold tracking-widest uppercase mt-3 mb-2 transition-opacity hover:opacity-80"
              style={{ backgroundColor: "#00C5D0", color: "#FFFFFF" }}
            >
              Compra Ahora
            </button>
            <p className="text-[15px] font-semibold text-center text-[#000000] mb-8">
              o inicia tu prueba de prospección sin cargo{" "}
              <button
                onClick={() => setModalOpen(true)}
                style={{ color: "#009AD0" }}
                className="underline"
              >
                (Ver)
              </button>
            </p>
            <div className="bg-[#EDFEFF] rounded-4xl p-6 flex flex-col gap-10 w-[394px] h-[770px]">
              <div>
                <p
                  className="text-xl font-bold mb-3 flex items-center gap-2 mt-3"
                  style={{ color: "#00C5D0" }}
                >
                  <img
                    src="/assets/price/icon-table1.png"
                    alt=""
                    className="w-4 h-4"
                  />
                  Perfil Optimizado
                </p>
                <ul className="space-y-2 text-base text-[#000000] font-light">
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>Lectura de CV con sugerencias de IA.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>
                      Reconocimiento automático de preferencias laborales y
                      habilidades personales.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>
                      Carga de varios roles laborales para búsquedas
                      discriminadas por expertise.
                    </span>
                  </li>
                  <li className="flex gap-2 font-medium text-[#000000]">
                    <span className="flex-shrink-0">•</span>
                    <span>Identidad optimizada para matching.</span>
                  </li>
                </ul>
              </div>
              <div>
                <p
                  className="text-xl font-bold mb-3 flex items-center gap-2"
                  style={{ color: "#00C5D0" }}
                >
                  <img
                    src="/assets/price/icon2-table.png"
                    alt=""
                    className="w-[23px] h-[21px]"
                  />
                  Prospección Inteligente
                </p>
                <ul className="space-y-2 text-base text-[#000000] font-light">
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>Scraping global de leads.</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>Prospección automática (hasta 25 leads/mes).</span>
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>Generación de prospectos calificados por nicho.</span>
                  </li>
                  <li className="flex gap-2 font-medium text-[#000000] text-base">
                    <span className="flex-shrink-0">•</span>
                    <span>
                      BB.DD. de contactos seleccionados, disponible en archivos
                      (Sheets, CSV).
                    </span>
                  </li>
                </ul>
              </div>
              <div>
                <p
                  className="text-xl font-bold mb-3 flex items-center gap-2"
                  style={{ color: "#00C5D0" }}
                >
                  <img
                    src="/assets/price/icon6-table.png"
                    alt=""
                    className="w-[23px] h-[21px]"
                  />
                  Contacto Activo
                </p>
                <ul className="space-y-2 text-base text-[#000000] font-light">
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>
                      Generador de propuestas con personalización de mensajes
                      adecuados a cada canal disponible.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>Envío automático de mensajes (Outreach)</span>
                  </li>
                  <li className="flex gap-2 font-medium text-[#000000] text-base">
                    <span className="flex-shrink-0">•</span>
                    <span>Activación de clientes (match).</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* COLUMNA 2: PROFESSIONAL */}
          <div className="pb-12 md:pr-12 relative">
            <div className="hidden md:block absolute -right-[14px] top-0 w-[1px] h-full bg-[#C8C8C8]" />
            <p
              className="text-2xl font-bold mb-1"
              style={{ color: "#628EE6" }}
            >
              GANDI PROFESSIONAL
            </p>
            <p className="text-base text-[#000000] mb-3 font-medium">
              Standard
            </p>
            <p className="text-sm text-[#000000] mb-6 font-light w-[400px]">
              El plan esencial para el freelancer de tiempo completo que busca
              trascender a las plataformas y escalar su operación independiente
              con múltiples contactos y clientes.
            </p>
            <div className="flex items-end gap-2 mb-1">
              <span className="text-[32px] font-normal text-[#000000] translate-y-1">
                US$
              </span>
              <span className="text-5xl font-normal text-[#000000]">39</span>
              <span className="text-[13px] text-[#000000] mb-2 font-light">
                Por mes, en un pago anual
                <br />
                (pago mensual US$ 48)
              </span>
            </div>
            <button
              className="w-[394px] h-12 rounded-full text-sm font-bold tracking-widest uppercase mt-4 mb-2 transition-opacity hover:opacity-80"
              style={{ backgroundColor: "#628EE6", color: "white" }}
            >
              Anótate en lista de espera
            </button>
            <p className="text-[15px] text-center font-light text-[#000000] mb-8">
              Prelanzamiento: beneficio promocional, 40% off.
            </p>
            <div className="bg-[#EEF2FC] rounded-4xl w-[394px] h-[622px] p-6 flex flex-col gap-5">
              <p className="text-sm font-medium text-[#000000]">
                Todo LAUNCHPAD +
              </p>

              <div>
                <p
                  className="text-xl font-bold mb-3 flex items-center gap-2"
                  style={{ color: "#628EE6" }}
                >
                  <img
                    src="/assets/price/icon4-table2.png"
                    alt=""
                    className="w-[17px] h-[14px]"
                  />
                  Asistencia de Proyectos
                </p>
                <ul className="space-y-2 text-base text-[#000000] font-light">
                  <li className="flex gap-2 font-medium text-[#000000]">
                    <span className="flex-shrink-0">•</span>
                    <span>
                      Prospección automática (hasta 2.000 créditos/mes).
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>
                      Automatización de brief y presupuesto con asistencia de
                      IA.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>
                      Recomendaciones de precios y skills más demandados.
                    </span>
                  </li>
                  <li className="flex gap-2">
                    <span className="flex-shrink-0">•</span>
                    <span>
                      Contratos inteligentes y modelo de factura tipo (invoice)
                      personalizable.
                    </span>
                  </li>
                  <li className="flex gap-2 font-medium text-[#000000]">
                    <span className="flex-shrink-0">•</span>
                    <span>Proyectos listos para la firma y ejecución.</span>
                  </li>
                </ul>
              </div>

              <div className="mt-5">
                <p
                  className="text-xl font-bold mb-3 flex items-center gap-2"
                  style={{ color: "#628EE6" }}
                >
                  <img
                    src="/assets/price/icon5-table2.png"
                    alt=""
                    className="w-5 h-5"
                  />
                  Gestión Administrada
                </p>
                <ul className="space-y-2 text-base text-[#000000] font-light">
                  <li className="flex gap-2">
                    <span>•</span>
                    <span>Registro de Proyectos.</span>
                  </li>
                  <li className="flex gap-2">
                    <span>•</span>
                    <span>Registro de Clientes.</span>
                  </li>
                  <li className="flex gap-2">
                    <span>•</span>
                    <span>Registro de Finanzas.</span>
                  </li>
                  <li className="flex gap-2">
                    <span>•</span>
                    <span>Estadísticas de consulta y seguimiento.</span>
                  </li>
                  <li className="flex gap-2 font-medium text-[#000000]">
                    <span className="flex-shrink-0">•</span>
                    <span>ERP con panel operativo.</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* COLUMNA 3: AGENCY */}
          <div className="pb-12">
            <p
              className="text-2xl font-bold mb-1"
              style={{ color: "#B616C2" }}
            >
              GANDI AGENCY
            </p>
            <p className="text-base text-[#000000] mb-3 font-medium">Pro</p>
            <p className="text-sm text-[#000000] mb-6 font-light">
              Dirigido al profesional premium que opera como estudio unipersonal
              o busca transicionar a agencia con salida al mercado y capacidades
              empresariales.
            </p>
            <div className="flex items-end gap-2 mb-1">
              <span className="text-[32px] font-normal text-[#000000] translate-y-1">
                US$
              </span>
              <span className="text-5xl font-normal text-[#000000]">99</span>
              <span className="text-[13px] text-[#000000] mb-2 leading-tight font-light">
                Por mes, en un pago anual
                <br />
                (pago mensual US$ 120)
              </span>
            </div>
            <button
              className="w-[394px] h-12 rounded-full text-sm font-bold tracking-widest uppercase mt-4 mb-2 transition-opacity hover:opacity-80"
              style={{ backgroundColor: "#B616C2", color: "white" }}
            >
              Consultar
            </button>
            <p className="text-[15px] font-light text-center text-[#000000] mb-8">
              Habla con un especialista.
            </p>
            <div className="bg-[#F5E6FA] rounded-4xl w-[394px] h-[642px] p-6">
              <p className="text-sm font-medium text-[#000000] mb-4">
                Todo PROFESSIONAL +
              </p>
              <p
                className="text-xl font-bold mb-3 flex items-center gap-2"
                style={{ color: "#B616C2" }}
              >
                <img
                  src="/assets/price/icon5-table3.png"
                  alt=""
                  className="w-[13px] h-[18px]"
                />
                Marketing de Marca Personal
              </p>
              <ul className="space-y-2 text-base text-[#000000] font-light">
                <li className="flex gap-2 font-medium text-[#000000]">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Prospección automática (hasta 10.000 créditos/mes).
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Brand kit (texto, imagen, audio, video) creado, analizado y
                    mejorado con IA.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Asistencia para la elaboración de contenidos (Inbound).
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Agenda de Redes Sociales, activación y calendario de
                    publicaciones.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Avatar interactivo para activación de entrevistas y
                    contactos asincrónicos.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Capacidades avanzadas de traducción y localización.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>Integraciones con ecosistema financiero y de CRM.</span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Análisis predictivo de tendencias de contratación (Business
                    Intelligence).
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>Soporte dedicado con gestor de éxito.</span>
                </li>
                <li className="flex gap-2 font-medium text-[#000000]">
                  <span className="flex-shrink-0">•</span>
                  <span>Estrategia completa de alto rendimiento.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* ── MOBILE ── */}
      <div
        className="block lg:hidden px-4 pt-8 pb-0 bg-[#EDFEFF]"
        style={{ fontFamily: "'Albert Sans', sans-serif" }}
      >
        {/* PLAN 1: LAUNCHPAD */}
        <div className="pb-10">
          <p
            className="text-[18px] font-bold mb-1"
            style={{ color: "#00c5d0" }}
          >
            GANDI LAUNCHPAD
          </p>
          <p className="text-[16px] font-medium text-[#000000] mb-2">Inicial</p>
          <p className="text-[16px] text-[#000000] mb-4 font-light">
            El punto de entrada al sistema GANDI. Explora la solución para
            conectar tu talento con prospectos interesantes.
          </p>
          <div className="flex items-end gap-2 mb-3">
            <span className="text-[32px] text-[#000000]">US$</span>
            <span className="text-[48px] font-normal text-[#000000]">19</span>
            <span className="text-[13px] text-[#000000] mb-1 font-light">
              Por mes, en un pago anual
              <br />
              (pago mensual US$ 24)
            </span>
          </div>
          <button
            className="w-full h-12 rounded-full text-sm font-bold tracking-widest uppercase mb-2 hover:opacity-80"
            style={{ backgroundColor: "#00c5d0", color: "#FFFFFF" }}
          >
            Compra Ahora
          </button>
          <p className="text-[16px] font-semibold text-center text-[#000000] mb-6">
            o inicia tu prueba de prospección sin cargo{" "}
            <button
              onClick={() => setModalOpen(true)}
              style={{ color: "#009AD0" }}
              className="underline"
            >
              (Ver)
            </button>
          </p>
          <div className="bg-[#EDFEFF] rounded-[20px] p-5 flex flex-col gap-6">
            <div>
              <p
                className="text-[18px] font-bold mb-2 flex items-center gap-2"
                style={{ color: "#00c5d0" }}
              >
                <img
                  src="/assets/price/icon-table1.png"
                  alt=""
                  className="w-4 h-4"
                />
                Perfil Optimizado
              </p>
              <ul className="space-y-2 text-[16px] text-[#000000] font-light">
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>Lectura de CV con sugerencias de IA.</span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Reconocimiento automático de preferencias laborales y
                    habilidades personales.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Carga adicional de roles laborales para búsquedas
                    discriminadas por expertise.
                  </span>
                </li>
                <li className="flex gap-2 font-medium text-[#000000]">
                  <span className="flex-shrink-0">•</span>
                  <span>Identidad optimizada para matching.</span>
                </li>
              </ul>
            </div>
            <div className="border-t border-[#00C5D0] my-2 -mx-5" />
            <div>
              <p
                className="text-[18px] font-bold mb-2 flex items-center gap-2"
                style={{ color: "#00c5d0" }}
              >
                <img
                  src="/assets/price/icon2-table.png"
                  alt=""
                  className="w-[23px] h-[21px]"
                />
                Prospección Inteligente
              </p>
              <ul className="space-y-2 text-[16px] text-[#000000] font-light">
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>Scraping global de leads.</span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>Prospección automática (hasta 25 leads/mes).</span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>Generación de prospectos calificados por nicho.</span>
                </li>
                <li className="flex gap-2 font-medium text-[#000000]">
                  <span className="flex-shrink-0">•</span>
                  <span>BB.DD. de contactos seleccionados.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Separador entre planes */}
        <div className="border-t border-[#C8C8C8] my-2 w-full -mx-4 ml-1 translate-y-2" />

        {/* PLAN 2: PROFESSIONAL */}
        <div className="py-10 bg-[#EEF2FC] -mx-4 px-4">
          <p
            className="text-[18px] font-bold mb-1"
            style={{ color: "#628EE6" }}
          >
            GANDI PROFESSIONAL
          </p>
          <p className="text-[16px] text-[#000000] mb-2 font-medium">
            Standard
          </p>
          <p className="text-[16px] text-[#000000] mb-4 font-light">
            El plan esencial para el freelancer de tiempo completo que busca
            trascender a las plataformas y escalar su operación independiente,
            con múltiples contactos y clientes.
          </p>
          <div className="flex items-end gap-2 mb-3">
            <span className="text-[32px] font-normal text-[#000000]">US$</span>
            <span className="text-[48px] font-normal text-[#000000]">49</span>
            <span className="text-[13px] text-[#000000] mb-1 font-light">
              Por mes, en un pago anual
              <br />
              (pago mensual US$ 60)
            </span>
          </div>
          <button
            className="w-full h-12 rounded-full text-sm font-bold tracking-widest uppercase mb-2 hover:opacity-80"
            style={{ backgroundColor: "#628EE6", color: "white" }}
          >
            Anótate en lista de espera
          </button>
          <p className="text-[15px] text-center font-light text-[#000000] mb-6">
            Prelanzamiento: beneficio promocional, 40% off.
          </p>
          <div className="bg-[#EEF2FC] rounded-[20px] p-5 flex flex-col gap-5">
            <p className="text-[14px] font-medium text-[#000000]">
              Todo LAUNCHPAD +
            </p>
            <div className="border-t border-[#A2C1FE] my-2 -mx-5" />
            <div>
              <p
                className="text-[18px] font-bold mb-2 flex items-center gap-2"
                style={{ color: "#628EE6" }}
              >
                <img
                  src="/assets/price/icon3-table2.png"
                  alt=""
                  className="w-[18px] h-[18px]"
                />
                Matching Activo
              </p>
              <ul className="space-y-2 text-[16px] font-light text-[#000000]">
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>Prospección automática de leads (sin límites).</span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Generador de propuestas con personalización de mensajes.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Estrategia automatizada de Outreach (contacto activo).
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>Agenda de entrevistas (Calendly).</span>
                </li>
                <li className="flex gap-2 font-medium text-[#000000]">
                  <span className="flex-shrink-0">•</span>
                  <span>Activación de clientes (match).</span>
                </li>
              </ul>
            </div>
            <div className="border-t border-[#A2C1FE] my-2 -mx-5" />
            <div>
              <p
                className="text-[18px] font-bold mb-2 flex items-center gap-2"
                style={{ color: "#628EE6" }}
              >
                <img
                  src="/assets/price/icon4-table2.png"
                  alt=""
                  className="w-[15px] h-[12px]"
                />
                Asistencia de Proyectos
              </p>
              <ul className="space-y-2 text-[16px] text-[#000000] font-light">
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Confección de brief y presupuesto con asistencia de IA.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Recomendaciones de Pricing: precios y skills más demandados.
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="flex-shrink-0">•</span>
                  <span>
                    Contratos inteligentes y modelo de factura tipo (invoice)
                    personalizable.
                  </span>
                </li>
                <li className="flex gap-2 font-medium text-[#000000]">
                  <span className="flex-shrink-0">•</span>
                  <span>Proyectos listos para la firma y ejecución.</span>
                </li>
              </ul>
            </div>
            <div className="border-t border-[#A2C1FE] my-2 -mx-5" />
            <div>
              <p
                className="text-[18px] font-bold mb-2 flex items-center gap-2"
                style={{ color: "#628EE6" }}
              >
                <img
                  src="/assets/price/icon5-table2.png"
                  alt=""
                  className="w-[18px] h-[18px]"
                />
                Gestión Administrada
              </p>
              <ul className="space-y-2 text-[16px] text-[#000000] font-light">
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Registro de Proyectos.</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Registro de Clientes.</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Registro de Finanzas.</span>
                </li>
                <li className="flex gap-2">
                  <span>•</span>
                  <span>Estadísticas de consulta y seguimiento.</span>
                </li>
                <li className="flex gap-2 font-medium text-gray-800">
                  <span>•</span>
                  <span>ERP con panel operativo.</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Separador entre planes */}
        <div className="border-t border-[#C8C8C8] my-2" />

        {/* PLAN 3: AGENCY */}
        <div className="pt-10 pb-10 bg-[#F5E6FA] -mx-4 px-4 -mt-4">
          <p
            className="text-[18px] font-bold mb-1"
            style={{ color: "#B616C2" }}
          >
            GANDI AGENCY
          </p>
          <p className="text-[16px] text-[#000000] mb-2 font-medium">Pro</p>
          <p className="text-[16px] text-[#000000] mb-4 font-light">
            Dirigido al profesional premium que opera como estudio unipersonal o
            busca transicionar a agencia con salida al mercado y capacidades
            empresariales.
          </p>
          <div className="flex items-end gap-2 mb-3">
            <span className="text-[32px] font-normal text-[#000000]">US$</span>
            <span className="text-[48px] font-normal text-[#000000]">99</span>
            <span className="text-[13px] text-[#000000] mb-1 leading-tight font-light">
              Por mes, en un pago anual
              <br />
              (pago mensual US$ 120)
            </span>
          </div>
          <button
            className="w-full h-12 rounded-full text-sm font-bold tracking-widest uppercase mb-2 hover:opacity-80"
            style={{ backgroundColor: "#B616C2", color: "white" }}
          >
            Consultar
          </button>
          <p className="text-[15px] font-light text-center text-[#000000] mb-6">
            Habla con un especialista.
          </p>
          <div className="bg-[#F5E6FA] rounded-[20px] p-5">
            <p className="text-[13px] font-medium text-[#000000] mb-3">
              Todo PROFESSIONAL +
            </p>

            <div className="border-t border-[#B616C2] my-2 -mx-5" />

            <p
              className="text-[18px] font-bold mb-2 flex items-center gap-2 mt-6"
              style={{ color: "#B616C2" }}
            >
              <img
                src="/assets/price/icon5-table3.png"
                alt=""
                className="w-[13px] h-[18px]"
              />
              Marketing de Marca Personal
            </p>
            <ul className="space-y-2 text-[16px] text-[#000000] font-light">
              <li className="flex gap-2">
                <span className="flex-shrink-0">•</span>
                <span>
                  Brand kit (texto, imagen, audio, video) creado, analizado y
                  mejorado con IA.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="flex-shrink-0">•</span>
                <span>
                  Asistencia para la elaboración de contenidos (Inbound).
                </span>
              </li>
              <li className="flex gap-2">
                <span className="flex-shrink-0">•</span>
                <span>
                  Agenda de Redes Sociales, activación y calendario de
                  publicaciones.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="flex-shrink-0">•</span>
                <span>
                  Avatar interactivo para activación de entrevistas y contactos
                  asincrónicos.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="flex-shrink-0">•</span>
                <span>Capacidades avanzadas de traducción y localización.</span>
              </li>
              <li className="flex gap-2">
                <span className="flex-shrink-0">•</span>
                <span>Integraciones con ecosistema financiero y de CRM.</span>
              </li>
              <li className="flex gap-2">
                <span className="flex-shrink-0">•</span>
                <span>
                  Análisis predictivo de tendencias de contratación (Business
                  Intelligence).
                </span>
              </li>
              <li className="flex gap-2">
                <span className="flex-shrink-0">•</span>
                <span>Soporte dedicado con gestor de éxito.</span>
              </li>
              <li className="flex gap-2 font-medium text-[#000000]">
                <span className="flex-shrink-0">•</span>
                <span>Estrategia completa de alto rendimiento.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 lg:p-10 w-full max-w-[538px] lg:h-[283px] text-center relative shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-5 text-[#083287] text-4xl font-normal"
            >
              ×
            </button>
            <h2 className="text-[24px] lg:text-[36px] font-normal text-[#083287] mb-4">
              Inicia tu prueba gratuita
            </h2>
            <p className="text-sm text-[#000000] mb-6 font-light">
              Activa ya mismo el cupón{" "}
              <strong className="text-[#083287] font-bold">GANDI FREE</strong> y
              podrás hacer una búsqueda personalizada, con entrega de hasta 10
              contactos de prospectos, sin ningún cargo. No requiere tarjeta.
            </p>
            <button
              className="w-full lg:w-[194px] h-12 rounded-full text-sm font-bold uppercase tracking-widest text-[#FFFFFF] hover:opacity-80"
              style={{ backgroundColor: "#083287" }}
            >
              ¡QUIERO MI CUPÓN!
            </button>
          </div>
        </div>
      )}
    </>
  )
}

export default PricingTable
