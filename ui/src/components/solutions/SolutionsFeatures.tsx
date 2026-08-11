import { ChevronLeft, ChevronRight } from "lucide-react"
import React from "react"
import { useNavigate } from "react-router-dom"

const SolutionsFeatures: React.FC = () => {
  const navigate = useNavigate()

    const goTo = (path: string) => {      
    navigate(path)
    window.scrollTo(0, 0)
  }


  return (
    <>
      {/* ── DESKTOP ── */}
      <section className="hidden lg:block mx-[10%] h-[2993px] mt-12 overflow-hidden rounded-[34px] mb-52 shadow-lg bg-[linear-gradient(180deg,#00C5D0_0%,#083287_100%)] px-16 py-20">
        {/* Bloque 1 */}
        <div className="flex flex-row items-start justify-between gap-12">
          <div className="flex flex-col gap-5 max-w-[620px]">
            <span className="text-[#FFFFFF] text-base font-extrabold uppercase tracking-[0.1em]">
              PERFIL OPTIMIZADO
            </span>
            <h2 className="text-[#FFFFFF] text-[70px] font-normal leading-[1.0] mt-4">
              Tu identidad profesional:
              <br />
              tu mayor capital
            </h2>
            <p className="text-[#FFFFFF] text-base leading-[1.7] max-w-[550px] mt-6">
              El módulo de{" "}
              <strong className="text-[#FFFFFF] font-bold">Perfil</strong>{" "}
              centraliza tus habilidades, portfolio y preferencias, utilizando
              IA para sincronizar, analizar tus data sources y blended para
              proyectar una imagen profesional atractiva con las demandas
              específicas de tus clientes. Esta es la base de datos que alimenta
              el siguiente paso:
              <strong className="block text-[#FFFFFF] font-bold">
                {" "}
                la prospección.
              </strong>
            </p>
            <ul className="flex flex-col gap-3 mt-2 text-base font-medium shadow-md text-[#FFFFFF] bg-[#009AD0] w-[442px] h-[195px] rounded-4xl justify-center px-6 py-16">
              {[
                <>
                  Reconocimiento automático de preferencias
                  <br />
                  laborales y habilidades personales.
                </>,
                <>
                  Carga de roles profesionales alternativos para <br />{" "}
                  búsquedas discriminadas por expertise.
                </>,
                <>
                  Identidad optimizada para prospección y <br /> matching.
                </>,
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-white text-base leading-[1.3] font-medium"
                >
                  <span className="mt-1 w-[10px] h-[10px] rounded-full bg-white shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex-1 flex justify-center">
            <img
              src="/assets/solutions/features1.png"
              alt="Perfil optimizado"
              className="w-[660px] h-[650px] rounded-2xl ml-12"
            />
          </div>
        </div>

        {/* Bloque 2 */}
        <div className="flex flex-row items-center justify-between gap-12 mt-44 -ml-56">
          <div className="flex-1 flex justify-center">
            <img
              src="/assets/solutions/features2.png"
              alt="Prospección inteligente"
              className="w-[660px] h-[660px] rounded-2xl"
            />
          </div>
          <div className="flex flex-col gap-5 max-w-[460px]">
            <span className="text-[#FFFFFF] text-base font-extrabold uppercase tracking-[0.1em] -ml-48">
              PROSPECCIÓN INTELIGENTE
            </span>
            <h2 className="text-white text-[70px] font-normal leading-[1.0] mt-4 -ml-48">
              Un motor que trabaja para <br /> vos 24/7
            </h2>
            <p className="text-[#FFFFFF] text-base leading-[1.7] font-normal -ml-48 max-w-[590px] mt-5">
              <strong className="text-[#FFFFFF] font-bold">GANDI Engine</strong>{" "}
              acciona bajo tu mando para activar búsquedas públicas, escaneando
              sin interrupciones en fuentes como LinkedIn, Google Maps y otros
              nichos especializados. El diferencial radica en el filtrado para
              puntuar cada oportunidad según el vínculo con tu perfil,
              eliminando el ruido y garantizando que solo los{" "}
              <strong className="text-[#FFFFFF] font-bold">
                prospectos calificados
              </strong>{" "}
              lleguen a tu base de datos.
            </p>
            <ul className="flex flex-col gap-3 mt-4 -ml-48 shadow-md text-[#FFFFFF] bg-[#009AD0] w-[442px] h-[171px] rounded-4xl justify-center px-9">
              {[
                "Scraping global de leads.",
                "Prospección automática.",
                "Generación de prospectos calificados por nicho.",
                "DB de contactos seleccionados a tu disposición.",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex items-center gap-3 text-white text-base leading-[1.6] -ml-5"
                >
                  <span className="w-[10px] h-[10px] -mt-1 rounded-full bg-white shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* SECCIÓN 1 */}
        <div className="mx-auto flex flex-col md:flex-row items-center gap-12 ml mt-44">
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
        </div>

        {/* Bloque 3 */}
        <div className="mt-48 pt-10 border-t border-[#009AD0] flex flex-row items-start gap-12">
          <div className="flex flex-col gap-3 max-w-[380px] mt-12">
            <span className="text-[#00C5D0] text-2xl font-bold">
              GANDI LAUNCHPAD
            </span>
            <span className="text-[#C8C8C8] text-sm font-bold">
              Nivel Inicial
            </span>
            <p className="text-white font-light text-xl leading-[1.2] w-[410px]">
              El punto de entrada al sistema GANDI. Explora el mercado para
              conectar tu talento con prospectos interesantes y cuenta con tu
              propia base de contactos seleccionados.
            </p>
          </div>
          <div className="flex flex-col gap-4 max-w-[520px] mt-12 relative ml-80">
            <h3 className="text-[#FFFFFF] text-2xl font-semibold">
              ¡Inicia tu prueba gratuita!
            </h3>
            <p className="text-[#FFFFFF] text-base leading-[1.1] font-light w-[550px]">
              Activa ya mismo el cupón{" "}
              <strong className="text-[#FFFFFF] font-bold">GANDI FREE</strong> y
              podrás hacer una búsqueda personalizada, con entrega de hasta 25
              contactos de prospectos, sin ningún cargo. No requiere tarjeta.
            </p>
            <button className="w-[268px] text-sm rounded-4xl self-start mt-2 h-12 !bg-[#00C5D0] hover:opacity-90 text-[#FFFFFF] font-bold">
              QUIERO MI CUPÓN GRATUITO
            </button>
          </div>
        </div>
      </section>

      {/* ── MOBILE ── */}
      <div className="block lg:hidden  mb-16">
        {/* Bloques 1 y 2 juntos en el mismo contenedor degradado */}
        <div className="bg-[linear-gradient(180deg,#00C5D0_0%,#083287_100%)] mx-4 rounded-[24px] overflow-hidden pb-8">
          {/* Imagen mobile bloque 1 — reemplaza la ruta */}
          <img
            src="/assets/solutions/features1-mobile.png"
            alt="Perfil optimizado"
            className="w-full h-[356px] object-contain object-top mt-5"
          />

          {/* Contenido bloque 1 */}
          <div className="flex flex-col gap-4 px-6 pt-6">
            <span className="text-[#FFFFFF] text-[12px] font-extrabold uppercase tracking-[0.1em]">
              PERFIL OPTIMIZADO
            </span>
            <h2 className="text-[#FFFFFF] text-[28px] font-normal leading-[1.1]">
              Tu identidad profesional: tu mayor capital
            </h2>
            <p className="text-[#FFFFFF] text-[14px] leading-[1.6]">
              El módulo de <strong>Perfil</strong> centraliza tus habilidades,
              portfolio y preferencias, utilizando IA para optimizarlos. Analiza
              tus skills duros y blandos para proyectar una imagen profesional
              alineada con las demandas específicas de los clientes. Esta es la
              base de datos que alimenta al siguiente paso:{" "}
              <strong>la prospección.</strong>
            </p>
            <ul className="flex flex-col gap-3 lg:mt-2 mt-4 lg:bg-[#009AD0] bg-[#00C5D0] rounded-[20px] px-5 py-5">
              {[
                "Reconocimiento automático de preferencias laborales y habilidades personales.",
                "Carga de roles profesionales alternativos para búsquedas discriminadas por expertise.",
                "Identidad optimizada para prospección y matching.",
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

          {/* Separador blanco antes de imagen bloque 2 */}
          <div className="border border-[#00C5D0] mt-12 w-[350px] mx-auto" />

          {/* Imagen mobile bloque 2 — reemplaza la ruta */}
          <img
            src="/assets/solutions/features2-mobile.png"
            alt="Prospección inteligente"
            className="w-full h-[356px] object-contain object-top mt-12"
          />

          {/* Contenido bloque 2 */}
          <div className="flex flex-col gap-4 px-6 pt-6">
            <span className="text-[#FFFFFF] text-[12px] font-extrabold uppercase tracking-[0.1em]">
              PROSPECCIÓN INTELIGENTE
            </span>
            <h2 className="text-[#FFFFFF] text-[28px] font-normal leading-[1.1]">
              Un motor que trabaja para vos 24/7
            </h2>
            <p className="text-[#FFFFFF] text-[14px] leading-[1.6]">
              <strong>GANDI Engine</strong> acciona bajo tu mando para activar
              búsquedas públicas, escaneando sin interrupciones en fuentes como
              LinkedIn, Google Maps y otros nichos especializados. El
              diferencial radica en el filtrado para puntuar cada oportunidad
              según el vínculo con tu perfil, eliminando el ruido y garantizando
              que solo los <strong>prospectos calificados</strong> lleguen a tu
              base de datos.
            </p>
            <ul className="flex flex-col gap-3 mt-2 lg:bg-[#009AD0] bg-[#00C5D0] rounded-[20px] px-5 py-5">
              {[
                "Scraping global de leads.",
                "Prospección automática.",
                "Generación de prospectos calificados por nicho.",
                "BB.DD. de contactos seleccionados.",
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

        {/* Separador blanco — justo antes del bloque 3 */}
        <div className="h-[3px] bg-white mx-4 my-1" />

        {/* Bloque 3 — GANDI LAUNCHPAD */}
        <div className="bg-[#083287] mx-4 rounded-[24px] pb-8 px-6 pt-8 flex flex-col gap-4 text-center items-center">
          <span className="text-[#009AD0] text-[18px] font-bold">
            GANDI LAUNCHPAD
          </span>
          <span className="text-[#C8C8C8] text-[13px] font-bold">
            Nivel Inicial
          </span>
          <p className="text-white text-[14px] leading-[1.5] font-light">
            El punto de entrada al sistema GANDI. Explora la solución para
            conectar tu talento con prospectos interesantes.
          </p>
          <h3 className="text-[#FFFFFF] text-[22px] font-semibold mt-2">
            ¡Inicia tu prueba gratuita!
          </h3>
          <p className="text-[#FFFFFF] text-[14px] leading-[1.5] font-light">
            Activa ya mismo el cupón <strong>GANDI FREE</strong> y podrás hacer
            una búsqueda personalizada, con entrega de hasta 10 contactos de
            prospectos, sin ningún cargo. No requiere tarjeta.
          </p>
          <button className="w-full text-[13px] rounded-full mt-2 h-12 lg:bg-[#009AD0] bg-[#00C5D0] hover:opacity-90 text-[#FFFFFF] font-bold">
            QUIERO MI CUPÓN GRATUITO
          </button>
        </div>

        {/* Navegación mobile */}
        <div className="flex justify-between px-6 mt-8">
          <button
            onClick={() => goTo("/solutions-b")}
            className="text-[#628EE6] text-[13px] font-medium flex items-center gap-1 hover:opacity-80"
          >
            <ChevronLeft
              size={15}
              strokeWidth={2}
            />{" "}
            IR A PROFESSIONAL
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
      <div className="hidden lg:flex mx-[10%] justify-between">
        <button
          onClick={() => goTo("/solutions-b")}
          className="relative -top-48 text-[#628EE6] text-base font-medium flex items-center gap-1 hover:opacity-80"
        >
          <ChevronLeft
            className="-mt-1 left-1 relative"
            size={15}
            strokeWidth={2}
          />{" "}
          IR A PROFESSIONAL
        </button>
        <button
          onClick={() => goTo("/solutions-c")}
          className="relative -top-48 text-[#B616C2] text-base font-medium flex items-center gap-1 hover:opacity-80"
        >
          IR A AGENCY{" "}
          <ChevronRight
            className="-mt-1 right-1 relative"
            size={15}
            strokeWidth={2}
          />
        </button>
      </div>
    </>
  )
}

export default SolutionsFeatures
