import { ChevronLeft, ChevronRight } from "lucide-react"
import React from "react"
import { useNavigate } from "react-router-dom"

const MatchingActivo: React.FC = () => {
  const navigate = useNavigate()

  const goTo = (path: string) => {
    navigate(path)
    window.scrollTo(0, 0)
  }

  return (
    <>
      {/* ── DESKTOP ── */}
      <section
        style={{
          background:
            "linear-gradient(180deg, #234A99 0%, #628EE6 20%, #1A4AAD 45%, #083287 65%, #083287 100%)",
          fontFamily: "'Albert Sans', sans-serif",
        }}
        className="hidden lg:block w-[1560px] mx-auto px-8 py-16 md:py-24 rounded-4xl mt-20 mb-52"
      >
        {/* SECCIÓN 1
        <div className="mx-auto flex flex-col md:flex-row items-center gap-12 ml">
          <div className="flex-1 text-[#FFFFFF] text-base font-extrabold left-10 relative">
            <p className="text-base font-extrabold tracking-widest uppercase mb-4 opacity-90">
              Contacto Activo
            </p>
            <h2 className="lg:text-[70px] md:text-5xl font-light leading-tight mb-6 mt-9">
              Conversaciones basadas en datos <br />
              clave
            </h2>
            <p className="text-sm md:text-base text-[#FFFFFF] font-normal mb-8 lg:text-base w-[590px]">
              Identificados los prospectos, la conexión se formaliza en el
              módulo de{" "}
              <strong className="text-[#FFFFFF] font-bold">Matching</strong>. La
              IA toma los datos del cliente y de tu perfil para redactar
              propuestas personalizadas y estrategias de outreach El lead
              detectado en la fase anterior se convierte en una{" "}
              <strong className="text-[#FFFFFF] font-bold">
                conversación activa
              </strong>
              , integrando tu agenda para cerrar entrevistas.
            </p>
            <div className="rounded-4xl p-6 bg-[#628EE6] w-[492px]">
              <ul className="space-y-3 font-medium">
                {[
                  "Generador de propuestas con personalización de mensajes.",
                  "Estrategia automatizada de Outreach (contacto activo).",
                  "Agenda de entrevistas (Calendly).",
                  "Activación de clientes (match).",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-base text-[#FFFFFF] opacity-90"
                  >
                    <span
                      className="mt-2 w-[9px] h-[9px] rounded-full flex-shrink-0"
                      style={{ backgroundColor: "white" }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex-1 flex justify-center md:justify-end">
            <div className="relative w-full max-w-3xl">
              <img
                src="/assets/solutionsb/photo-b.png"
                alt="Conversación activa con cliente"
                className="w-[660px] h-[660px] ml-4 rounded-3xl object-cover shadow-2xl"
              />
            </div>
          </div>
        </div> */}

        {/* SECCIÓN 2 */}
        <div className="mx-auto flex flex-col md:flex-row items-center gap-12 -mt-3">
          <div className="flex-1 flex justify-center md:justify-start">
            <div className="relative w-full max-w-3xl">
              <img
                src="/assets/solutionsb/photo3-b.png"
                alt="Seguridad en los contratos"
                className="w-full h-[660px] rounded-3xl object-cover shadow-2xl ml-12"
              />
              <div className="absolute">
                <img
                  src="/assets/solutionsb/icon.png"
                  alt="Seguridad en los contratos"
                  className="w-[84px] h-[72px] object-cover ml-28 -mt-24"
                />
              </div>
            </div>
          </div>
          <div className="flex-1 text-[#FFFFFF] ml-20">
            <p className="text-base font-extrabold text-[#FFFFFF] mb-4 opacity-90">
              ASISTENCIA DE PROYECTOS
            </p>
            <h2 className="text-4xl text-[#FFFFFF] lg:text-[70px] md:text-5xl font-light leading-tight mb-6 mt-6">
              Seguridad en los contratos
            </h2>
            <p className="text-sm md:text-base lg:text-base leading-relaxed opacity-80 mb-8 w-[550px] mt-16">
              Cuando el cliente dice "sí", estamos en la etapa de{" "}
              <strong className="text-[#FFFFFF] font-bold">Proyecto</strong>.
              Gandi pule el{" "}
              <em className="text-[#FFFFFF] font-light">briefing</em> y el
              presupuesto basándose en lo conversado. Esa propuesta aceptada se
              transforma automáticamente en un{" "}
              <strong className="text-[#FFFFFF] font-bold">
                contrato de trabajo
              </strong>{" "}
              con tareas, pagos y entregables definidos, e incluso genera el
              modelo de factura al finalizar la tarea.
            </p>
            <div className="p-6 bg-[#628EE6] w-[502px] rounded-4xl mt-[60px]">
              <ul className="space-y-3">
                {[
                  "Confección de brief y presupuesto con asistencia de IA.",
                  "Recomendaciones de Pricing: precios y skills más demandados.",
                  "Contratos inteligentes y modelo de factura tipo (invoice) personalizable.",
                  "Proyectos listos para la firma y ejecución.",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-base text-[#FFFFFF] opacity-90"
                  >
                    <span
                      className="mt-2 w-[9px] h-[9px] rounded-full flex-shrink-0"
                      style={{ backgroundColor: "white" }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* SECCIÓN 3 */}
        <div className="mx-auto flex flex-col md:flex-row items-center gap-12 mt-44 ml-20">
          <div className="flex-1 text-[#FFFFFF]">
            <p className="text-base font-extrabold mb-4 opacity-90 mt-8">
              GESTIÓN ADMINISTRADA
            </p>
            <h2 className="text-4xl lg:text-[70px] md:text-5xl font-light leading-tight mb-16">
              Control total <br />
              del pipeline
            </h2>
            <p className="text-sm md:text-base lg:text-base leading-relaxed opacity-80 mb-8 w-[550px]">
              Mientras todo lo anterior sucede, el módulo de{" "}
              <strong className="text-[#FFFFFF] font-bold">Gestión</strong>{" "}
              actúa como la{" "}
              <strong className="text-[#FFFFFF] font-bold">
                memoria del sistema
              </strong>
              . Registra cada prospecto, cada contrato firmado y cada ingreso en
              un panel operativo unificado. Esto elimina la necesidad de llevar
              planillas separadas; el estatus de tus proyectos y clientes y tus
              finanzas conviven en el mismo lugar.
            </p>
            <div className="p-6 bg-[#628EE6] w-[378px] rounded-4xl mt-20">
              <ul className="space-y-3">
                {[
                  "Registro de Proyectos.",
                  "Registro de Clientes.",
                  "Registro de Finanzas.",
                  "Estadísticas de consulta y seguimiento.",
                  "ERP con panel operativo.",
                ].map((item, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 text-base text-[#FFFFFF] opacity-90"
                  >
                    <span
                      className="mt-2 w-[9px] h-[9px] rounded-full flex-shrink-0"
                      style={{ backgroundColor: "white" }}
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="flex-1 flex justify-center md:justify-end">
            <div className="relative w-full max-w-none">
              <img
                src="/assets/solutionsb/photo2-b.png"
                alt="Control total del pipeline"
                className="w-[660px] h-[660px] rounded-3xl object-cover shadow-2xl mt-10"
              />
            </div>
          </div>
        </div>

        {/* SECCIÓN 4 */}
        <div className="max-w-6xl mx-auto mt-44">
          <div className="w-[120%] h-px mb-16 bg-[#628EE6] mr-auto -ml-32" />
          <div className="flex flex-col md:flex-row items-start gap-12 -ml-24">
            <div className="flex-1 text-[#FFFFFF]">
              <p className="text-2xl font-bold text-[#628EE6] mb-1">
                GANDI PROFESSIONAL
              </p>
              <p className="text-sm font-bold mb-4">Nivel Standard</p>
              <p className="text-xl md:text-lg w-[450px] !leading-[1.2]">
                El plan esencial para el trabajador independiente de tiempo
                completo, que busca trascender a las plataformas y escalar su
                operación, con múltiples contactos y clientes.
              </p>
            </div>
            <div className="flex-1 text-[#FFFFFF] ml-44">
              <h3 className="text-xl md:text-2xl lg:text-2xl font-semibold mb-3">
                ¡Prelanzamiento con 40% Off!
              </h3>
              <p className="text-base opacity-80 mb-6 leading-[1.2] w-[480px]">
                Anótate ahora en lista de espera y obtendrás un 40% de descuento
                en el precio de lista cuando lancemos esta categoría. ¡Sé de los
                primeros y gana!
              </p>
              <button
                className="px-8 h-12 rounded-full text-sm font-bold tracking-widest mt-3 uppercase transition-opacity duration-200 hover:opacity-80"
                style={{
                  backgroundColor: "#628EE6",
                  color: "white",
                  border: "1px solid rgba(255,255,255,0.3)",
                }}
              >
                Quiero anotarme en lista de espera
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── MOBILE ── */}
      <div className="block lg:hidden mt-8 mb-16">
        <div
          className="mx-4 rounded-[24px] overflow-hidden pb-8"
          style={{
            background:
              "linear-gradient(180deg, #234A99 0%, #628EE6 20%, #1A4AAD 45%, #083287 65%, #083287 100%)",
          }}
        >
          {/* SECCIÓN 1 */}
          <img
            src="/assets/solutionsb/photo-b-mobile.png"
            alt="Conversación activa"
            className="w-full h-[356px] object-contain mt-10"
          />
          <div className="flex flex-col gap-4 px-6 pt-6">
            <span className="text-white text-[12px] font-extrabold uppercase tracking-[0.1em]">
              Matching Activo
            </span>
            <h2 className="text-white text-[28px] font-light leading-[1.1]">
              Conversaciones basadas en datos clave
            </h2>
            <p className="text-white text-[14px] leading-[1.6]">
              Identificados los prospectos, la conexión se formaliza en el
              módulo de <strong>Matching</strong>. La IA toma los datos del
              cliente y de tu perfil para redactar propuestas personalizadas y
              estrategias de <em>outreach</em>. El lead detectado en la fase
              anterior se convierte en una <strong>conversación activa</strong>,
              integrando tu agenda para cerrar entrevistas.
            </p>
            <ul className="flex flex-col gap-3 mt-2 bg-[#628EE6] rounded-[20px] px-5 py-5">
              {[
                "Generador de propuestas con personalización de mensajes.",
                "Estrategia automatizada de Outreach (contacto activo).",
                "Agenda de entrevistas (Calendly).",
                "Activación de clientes (match).",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-white text-[13px] leading-[1.4]"
                >
                  <span className="mt-1 w-[8px] h-[8px] rounded-full bg-white shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Separador */}
          <div className="border border-[#00C5D0] mt-10 mx-auto w-[350px]" />

          {/* SECCIÓN 2 */}
          <img
            src="/assets/solutionsb/photo3-b-mobile.png"
            alt="Seguridad en los contratos"
            className="w-full h-[356px] mt-10 object-contain"
          />
          <div className="flex flex-col gap-4 px-6 pt-6">
            <span className="text-white text-[12px] font-extrabold uppercase tracking-[0.1em]">
              Asistencia de Proyectos
            </span>
            <h2 className="text-white text-[28px] font-light leading-[1.1]">
              Seguridad en los contratos
            </h2>
            <p className="text-white text-[14px] leading-[1.6]">
              Cuando el cliente dice "sí", estamos en la etapa de{" "}
              <strong>Proyecto</strong>. Gandi pule el <em>briefing</em> y el
              presupuesto basándose en lo conversado. Esa propuesta aceptada se
              transforma automáticamente en un{" "}
              <strong>contrato de trabajo</strong> con tareas, pagos y
              entregables definidos, e incluso genera el modelo de factura al
              finalizar la tarea.
            </p>
            <ul className="flex flex-col gap-3 mt-2 bg-[#628EE6] rounded-[20px] px-5 py-5">
              {[
                "Confección de brief y presupuesto con asistencia de IA.",
                "Recomendaciones de Pricing: precios y skills más demandados.",
                "Contratos inteligentes y modelo de factura tipo (invoice) personalizable.",
                "Proyectos listos para la firma y ejecución.",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-white text-[13px] leading-[1.4]"
                >
                  <span className="mt-1 w-[8px] h-[8px] rounded-full bg-white shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          {/* Separador */}
          <div className="border border-[#00C5D0] mt-10 mx-auto w-[350px]" />

          {/* SECCIÓN 3 */}
          <img
            src="/assets/solutionsb/photo2-b-mobile.png"
            alt="Control total del pipeline"
            className="w-full h-[356px] mt-10 object-contain"
          />
          <div className="flex flex-col gap-4 px-6 pt-6">
            <span className="text-white text-[12px] font-extrabold uppercase tracking-[0.1em]">
              Gestión Administrada
            </span>
            <h2 className="text-white text-[28px] font-light leading-[1.1]">
              Control total del pipeline
            </h2>
            <p className="text-white text-[14px] leading-[1.6]">
              Mientras todo lo anterior sucede, el módulo de{" "}
              <strong>Gestión</strong> actúa como la{" "}
              <strong>memoria del sistema</strong>. Registra cada prospecto,
              cada contrato firmado y cada ingreso en un panel operativo
              unificado. Esto elimina la necesidad de llevar planillas
              separadas; el estatus de tus proyectos y clientes y tus finanzas
              conviven en el mismo lugar.
            </p>
            <ul className="flex flex-col gap-3 mt-2 bg-[#628EE6] rounded-[20px] px-5 py-5">
              {[
                "Registro de Proyectos.",
                "Registro de Clientes.",
                "Registro de Finanzas.",
                "Estadísticas de consulta y seguimiento.",
                "ERP con panel operativo.",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-white text-[13px] leading-[1.4]"
                >
                  <span className="mt-1 w-[8px] h-[8px] rounded-full bg-white shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Separador blanco antes del bloque 4 */}
        <div className="h-[3px] bg-white mx-4 my-1" />

        {/* SECCIÓN 4 */}
        <div
          className="mx-4 rounded-[24px] pb-8 px-6 pt-8 flex flex-col gap-4 text-center items-center"
          style={{ background: "#083287" }}
        >
          <span className="text-[#628EE6] text-[18px] font-bold">
            GANDI PROFESSIONAL
          </span>
          <span className="text-[#C8C8C8] text-[13px] font-bold">
            Nivel Standard
          </span>
          <p className="text-white text-[14px] leading-[1.5] font-light">
            El plan esencial para el freelancer de tiempo completo que busca
            trascender a las plataformas y escalar su operación independiente
            con múltiples contactos y clientes.
          </p>
          <h3 className="text-white text-[22px] font-semibold mt-2">
            ¡Prelanzamiento con 40% Off!
          </h3>
          <p className="text-white text-[14px] leading-[1.5] font-light">
            Anótate ahora en lista de espera y obtendrás un 40% de descuento en
            el precio de lista cuando lancemos esta categoría. ¡Sé de los
            primeros y gana!
          </p>
          <button
            className="w-full text-[13px] rounded-full mt-2 h-12 font-bold uppercase tracking-widest hover:opacity-80"
            style={{ backgroundColor: "#628EE6", color: "white" }}
          >
            ANOTARME EN LISTA DE ESPERA
          </button>
        </div>

        {/* Navegación mobile */}
        <div className="flex justify-between px-6 mt-8">
          <button
            onClick={() => goTo("/solutions")}
            className="text-[#009AD0] text-[13px] font-medium flex items-center gap-1 hover:opacity-80"
          >
            <ChevronLeft
              size={15}
              strokeWidth={2}
            />{" "}
            IR A LAUNCHPAD
          </button>
          <button
            onClick={() => goTo("/solutions-c")}
            className="text-[#B616C2] text-[13px] font-medium flex items-center gap-1 hover:opacity-80"
          >
            IR A AGENCY{" "}
            <ChevronRight
              size={15}
              strokeWidth={2}
            />
          </button>
        </div>
      </div>

      {/* Navegación desktop */}
      <div className="hidden lg:flex w-[1560px] mx-auto justify-between">
        <button
          onClick={() => goTo("/solutions")}
          className="relative -top-48 text-[#009AD0] text-base font-medium flex items-center gap-1 hover:opacity-80"
        >
          <ChevronLeft
            className="relative left-1"
            size={17}
            strokeWidth={2}
          />{" "}
          IR A LAUNCHPAD
        </button>
        <button
          onClick={() => goTo("/solutions-c")}
          className="relative -top-48 text-[#B616C2] text-base font-medium flex items-center gap-1 hover:opacity-80"
        >
          IR A AGENCY{" "}
          <ChevronRight
            className="relative right-1"
            size={17}
            strokeWidth={2}
          />
        </button>
      </div>
    </>
  )
}

export default MatchingActivo
