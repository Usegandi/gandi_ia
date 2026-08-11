import React from "react"
import "../../../styles/landing.css"
import { Link } from "react-router-dom"

const LandingHero: React.FC = () => {
  return (
    <section className="relative w-full min-h-[auto] lg:min-h-[1200px] pt-[78px] overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-[linear-gradient(138deg,#00C5D0_12%,#628EE6_53%,#B616C2_88%)] z-0" />

      <div className="relative z-10 container mx-auto px-3 lg:px-24 flex flex-col lg:flex-row items-start lg:items-center justify-between lg:min-h-[900px] gap-6 lg:gap-12">
        {/* ── TEXT BLOCK ── */}
        <div className="flex flex-col gap-3 lg:gap-8 w-full lg:max-w-[682px] pt-8 md:pt-16 lg:pt-0 ml-0 lg:-ml-20 mt-6 lg:mt-20 items-start lg:items-start text-left lg:text-left">
          <span className="text-[#083287] text-[13px] lg:text-[20px] font-[800] uppercase tracking-wider">
            freelance ai engine
          </span>

          <h1 className="leading-[1.05] flex flex-col gap-0">
            <span className="text-white text-[34px] lg:text-[80px] font-[400] lg:whitespace-nowrap">
              Tu asistente de IA
            </span>
            <span className="text-[#083287] text-[34px] lg:text-[80px] font-[700] lg:whitespace-nowrap">
              para la autonomía
            </span>
            <span className="text-[#083287] text-[34px] lg:text-[80px] font-[700] lg:whitespace-nowrap">
              freelance
            </span>
          </h1>

          <p className="text-white text-[15px] lg:text-[18px] font-normal leading-[1.5] mt-1 lg:mt-5 w-full lg:max-w-[681px]">
            GANDI es tu copiloto automático para que resuelvas, en un sólo
            sitio, tu búsqueda de clientes, la gestión de tus proyectos y la
            automatización de tu negocio.
          </p>

          {/* ── DASHBOARD IMAGE (mobile only) ── */}
          <div className="block lg:hidden w-screen relative mt-8 mb-2 -mx-3">
            {/* Dashboard */}
            <img
              src="/assets/landing/landing-hero.png"
              alt="Gandi Dashboard"
              className="w-full drop-shadow-2xl rounded-xl scale-[1.1]"
            />
            {/* User hero — arriba a la derecha del dashboard */}
            <img
              src="/assets/landing/user-hero.png"
              alt="User"
              className="absolute -top-4 left-1 ml-52 w-[72px] h-auto animate-float z-10 mt-3"
            />
            {/* Insight — abajo a la derecha, solapado */}
            <img
              src="/assets/landing/insigth.png"
              alt="Insight"
              className="absolute -bottom-6 top-48 left-60 w-[170px] h-auto animate-float [animation-delay:1.5s] z-10"
            />
          </div>

          {/* "Explora..." + botón — debajo del dashboard en mobile */}
          <p className="text-white text-[18px] lg:text-[20px] font-semibold leading-[1.3] w-full lg:max-w-[473px] lg:mt-5 text-center lg:text-left">
            Explora cientos de millones de empresas y encuentra tu cliente
            ideal.
          </p>

          <div className="mt-2 lg:mt-8 w-full flex justify-center lg:justify-start">
            <Link
              to="/register"
              className="btn-premium w-[220px] lg:w-48 h-12 text-[14px] shadow-[0_0_5.8px_1px_rgba(255,255,255,1)] flex items-center justify-center"
            >
              EMPEZAR AHORA
            </Link>
          </div>

          {/* bottom padding on mobile so content breathes before logo bar */}
          <div className="block lg:hidden h-6" />
        </div>

        {/* ── DESKTOP IMAGES (hidden on mobile) ── */}
        <img
          src="/assets/landing/landing-hero.png"
          alt="Gandi Dashboard"
          className="hidden lg:block absolute left-26 top-[78px] w-[850px] h-[850px] drop-shadow-2xl -right-24"
        />
        <img
          src="/assets/landing/user-hero.png"
          alt="User"
          className="hidden lg:block absolute top-[100px] right-[222px] w-[120px] h-auto mt-8 animate-float"
        />
        <img
          src="/assets/landing/insigth.png"
          alt="Insight"
          className="hidden lg:block absolute top-[100px] -right-[50px] w-[307px] h-[241px] animate-float [animation-delay:1.5s] mt-96"
        />
      </div>

      {/* ── LOGOS / SOCIAL PROOF ── */}
      <div
        className="relative w-full flex flex-col md:flex-row items-center px-[6%] lg:px-[10%] py-10 lg:py-14 gap-6 md:gap-12 z-20 mt-6 lg:mt-28"
        style={{ background: "linear-gradient(to right, #083287, #000000)" }}
      >
        <div className="shrink-0 text-center md:text-left lg:w-[303px]">
          <p className="text-white text-[15px] lg:text-[16px] font-bold leading-[1.3]">
            GANDI La opción de preferencia para los usuarios de las principales
            plataformas:
          </p>
        </div>

        {/* Desktop logos */}
        <div className="hidden lg:flex gap-16 items-center ml-8">
          <img
            src="/assets/landing/linkedin.png"
            className="ml-3 h-10 w-auto"
          />
          <img
            src="/assets/landing/up.png"
            className="ml-3 h-10 w-auto"
          />
          <img
            src="/assets/landing/drive.png"
            className="ml-3 h-12 w-auto"
          />
          <img
            src="/assets/landing/fi.png"
            className="ml-3 h-12 w-auto"
          />
          <img
            src="/assets/landing/ball.png"
            className="ml-3 h-11 w-auto"
          />
          <img
            src="/assets/landing/triangle.png"
            className="ml-3 w-14 h-11"
          />
          <img
            src="/assets/landing/notion.png"
            className="ml-3 w-11 h-11"
          />
          <img
            src="/assets/landing/w.png"
            className="ml-3 h-11 w-auto"
          />
          <img
            src="/assets/landing/be.png"
            className="ml-3 w-[43px] h-[27px]"
          />
          <img
            src="/assets/landing/canva.png"
            className="ml-3 w-[46px] h-[46px]"
          />
        </div>

        {/* Mobile logos */}
        <div className="flex lg:hidden flex-wrap items-center w-full gap-y-4">
          <div className="w-1/5 flex justify-center">
            <img
              src="/assets/landing/linkedin.png"
              className="h-7 w-auto"
            />
          </div>
          <div className="w-1/5 flex justify-center">
            <img
              src="/assets/landing/up.png"
              className="h-7 w-auto"
            />
          </div>
          <div className="w-1/5 flex justify-center">
            <img
              src="/assets/landing/drive.png"
              className="h-8 w-auto"
            />
          </div>
          <div className="w-1/5 flex justify-center">
            <img
              src="/assets/landing/fi.png"
              className="h-8 w-auto"
            />
          </div>
          <div className="w-1/5 flex justify-center">
            <img
              src="/assets/landing/ball.png"
              className="h-7 w-auto"
            />
          </div>
          <div className="w-1/5 flex justify-center">
            <img
              src="/assets/landing/triangle.png"
              className="w-10 h-7"
            />
          </div>
          <div className="w-1/5 flex justify-center">
            <img
              src="/assets/landing/notion.png"
              className="w-7 h-7"
            />
          </div>
          <div className="w-1/5 flex justify-center">
            <img
              src="/assets/landing/w.png"
              className="h-7 w-auto"
            />
          </div>
          <div className="w-1/5 flex justify-center">
            <img
              src="/assets/landing/be.png"
              className="w-[34px] h-[21px]"
            />
          </div>
          <div className="w-1/5 flex justify-center">
            <img
              src="/assets/landing/canva.png"
              className="w-[34px] h-[34px]"
            />
          </div>
        </div>
      </div>
    </section>
  )
}

export default LandingHero
