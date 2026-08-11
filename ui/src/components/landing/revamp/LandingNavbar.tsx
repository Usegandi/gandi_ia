import React, { useState } from "react"
import { Link } from "react-router-dom"
import "../../../styles/landing.css"

const LandingNavbar: React.FC = () => {
  const [dropdownOpen, setDropdownOpen] = useState<
    "soluciones" | "precios" | null
  >(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  return (
    <>
      <nav className="fixed top-0 left-0 w-full lg:h-[78px] h-[90px] bg-white/95 backdrop-blur-sm z-[1000] shadow-sm flex items-center justify-between lg:px-[10%] px-6">
        <Link
          to="/"
          className="flex items-center hover:opacity-85 transition-opacity"
        >
          <img
            src="/assets/landing/logo.png"
            alt="GANDI"
            className="lg:h-12 lg:w-auto h-[38px] w-[126px]"
          />
        </Link>

        {/* Nav pill — desktop only */}
        <div className="relative hidden lg:block">
          <div className="md:flex border border-[#c0c0c0] rounded-[23px] w-64 h-12 gap-4 flex items-center justify-center bg-white">
            <button
              onClick={() =>
                setDropdownOpen(
                  dropdownOpen === "soluciones" ? null : "soluciones",
                )
              }
              className="text-[13px] text-[#727272] tracking-[1px] hover:text-[#083287] transition-colors"
            >
              Soluciones
            </button>
            <span className="text-[#c0c0c0]">|</span>
            <Link
              to="/price"
              className="text-[13px] text-[#727272] tracking-[1px] hover:text-[#083287] transition-colors"
            >
              Precios
            </Link>
          </div>
          {dropdownOpen === "soluciones" && (
            <div className="absolute top-[calc(100%-23px)] left-1/2 -translate-x-1/2 w-52 bg-white border border-[#c0c0c0] rounded-b-[23px] rounded-t-none pt-10 pb-4 px-6 shadow-lg z-[-1]">
              <ul className="flex flex-col gap-2 text-[#727272] text-sm">
                <li className="hover:text-[#083287] cursor-pointer">
                  <a href="/solutions">· GANDI Launchpad</a>
                </li>
                <li className="hover:text-[#083287] cursor-pointer">
                  <a href="/solutions-b">· GANDI Professional</a>
                </li>
                <li className="hover:text-[#083287] cursor-pointer">
                  <a href="/solutions-c">· GANDI Agency</a>
                </li>
              </ul>
            </div>
          )}
        </div>

        {/* CTA — desktop only */}
        <a
          href="/login"
          className="hidden lg:flex bg-[#083287] items-center justify-center text-white w-32 h-12 rounded-[23px] text-[13px] font-[700] tracking-[1px] hover:opacity-90 transition-all"
        >
          INGRESA
        </a>

        {/* Hamburger — mobile only */}
        <button
          className="lg:hidden flex flex-col justify-center items-center w-10 h-10 gap-[3px]"
          onClick={() => setDrawerOpen(true)}
        >
          <span className="w-8 h-[4px] bg-[#083287] rounded-full" />
          <span className="w-8 h-[4px] bg-[#083287] rounded-full" />
          <span className="w-8 h-[4px] bg-[#083287] rounded-full" />
        </button>
      </nav>

      {/* Overlay */}
      {drawerOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-[1001] lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Drawer panel — card que cae desde el navbar */}
      <div
        className={`fixed top-[90px] left-1/2 -translate-x-1/2 w-[368px] h-[403px] bg-white z-[1002] shadow-xl transition-all duration-300 lg:hidden flex flex-col rounded-b-[24px] ${
          drawerOpen
            ? "opacity-100 pointer-events-auto"
            : "opacity-0 pointer-events-none"
        }`}
      >
        {/* Links */}
        <div className="flex flex-col px-6">
          <div className="py-5">
            <span className="text-[#727272] text-[15px] font-semibold">
              Soluciones
            </span>
            <ul className="flex flex-col gap-3 mt-3">
              <li>
                <a
                  href="/solutions"
                  className="text-[#727272] text-[14px] hover:text-[#083287]"
                  onClick={() => setDrawerOpen(false)}
                >
                  · GANDI Launchpad
                </a>
              </li>
              <li>
                <a
                  href="/solutions-b"
                  className="text-[#727272] text-[14px] hover:text-[#083287]"
                  onClick={() => setDrawerOpen(false)}
                >
                  · GANDI Professional
                </a>
              </li>
              <li>
                <a
                  href="/solutions-c"
                  className="text-[#727272] text-[14px] hover:text-[#083287]"
                  onClick={() => setDrawerOpen(false)}
                >
                  · GANDI Agency
                </a>
              </li>
            </ul>
          </div>

          <div className="py-5 border-b border-[#083287]">
            <ul className="-mt-6">
              <li>
                <a
                  href="/price"
                  className="text-[#727272] text-[15px] hover:text-[#083287]"
                  onClick={() => setDrawerOpen(false)}
                >
                  · Precios
                </a>
              </li>
            </ul>
          </div>

          {/* Botón entre las rayas */}
          <div className="py-5 border-b border-[#083287] flex justify-center">
            <a
              href="/login"
              className="bg-[#083287] flex items-center justify-center text-white w-[170px] h-12 rounded-[23px] text-[13px] font-[700] tracking-[1px] hover:opacity-90 transition-all"
            >
              INGRESAR
            </a>
          </div>
        </div>

        {/* ¿No tienes cuenta? */}
        <div className="px-6 py-4 flex justify-center gap-1 text-sm mt-6">
          <span className="text-[#000000] font-normal">¿No tienes cuenta?</span>
          <a
            href="/register"
            className="text-[#00C5D0] font-bold hover:underline"
            onClick={() => setDrawerOpen(false)}
          >
            Regístrate ahora
          </a>
        </div>
      </div>
    </>
  )
}

export default LandingNavbar
