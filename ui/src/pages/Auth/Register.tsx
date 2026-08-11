import React from "react"
import { useAuthForm } from "../../hooks/useAuthForm"
import { usePlatform } from "../../contexts/PlatformContext"
import defaultLogo from "../../../public/assets/icons/ISO GANDI.png"

const RegisterPage: React.FC = () => {
  const { config, text } = usePlatform()
  const [logoSrc, setLogoSrc] = React.useState(
    config.logo_url || "/assets/auth/logo-auth.png" || defaultLogo,
  )

  React.useEffect(() => {
    setLogoSrc(config.logo_url || "/assets/auth/logo-auth.png" || defaultLogo)
  }, [config.logo_url])
  const { formData, isLoading, error, handleChange, handleSubmit } =
    useAuthForm({
      endpoint: "/users/register/",
      onSuccess: () => {
        window.location.href = "/login?registered=true"
      },
    })

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4 font-sans">
      {/* Degradado solo mobile */}
      <div
        className="absolute inset-0 lg:hidden z-0"
        style={{
          background:
            "linear-gradient(135deg, #00C5D0 0%, #628EE6 50%, #B616C2 100%)",
        }}
      />
      <div className="bg-white rounded-4xl shadow-lg z-10 lg:w-auto w-[368px] lg:max-w-[468px]  lg:min-h-[700px] h-[727px] px-10 py-10 md:px-14 md:py-14 border border-slate-50 lg:mt-[110px]">
        <img
          src={logoSrc}
          alt={text("auth", "logo_alt")}
          className="w-12 h-12 object-contain mx-auto mb-5 hidden lg:block"
        />
        {/* Logo mobile — reemplaza la ruta */}
        <img
          src="/assets/auth/logo-mobile.png"
          alt={text("auth", "logo_alt")}
          className="block lg:hidden w-12 h-12 object-contain mx-auto -mt-3 mb-4"
        />

        <h1 className="text-center lg:text-2xl text-[22px] font-normal lg:font-bold lg:text-[#083287] text-[#000000] mb-8 leading-snug">
          {text("auth", "register_welcome")}
        </h1>

        <form
          onSubmit={handleSubmit}
          className="w-full space-y-5"
        >
          {error && (
            <div className="p-3 bg-red-50 text-red-500 rounded-xl text-xs border border-red-100 text-center">
              {error}
            </div>
          )}

          {/* Nombre y Apellido */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="first_name"
                className="text-xs text-[#000000] font-normal"
              >
                Nombre
              </label>
              <input
                id="first_name"
                type="text"
                placeholder=""
                value={formData.first_name || ""}
                onChange={(e) => handleChange("first_name", e.target.value)}
                required
                className="border lg:border-[#F5F5F5] border-[#D9D9D9] rounded-xl px-4 py-3 text-base text-[#727272] placeholder-[#727272] outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label
                htmlFor="last_name"
                className="text-xs text-[#000000] font-normal"
              >
                Apellido
              </label>
              <input
                id="last_name"
                type="text"
                placeholder=""
                value={formData.last_name || ""}
                onChange={(e) => handleChange("last_name", e.target.value)}
                required
                className="border lg:border-[#F5F5F5] border-[#D9D9D9] rounded-xl px-4 py-3 text-base text-gray-700 placeholder-[#727272] outline-none "
              />
            </div>
          </div>

          {/* Nombre de Usuario */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="username"
              className="text-xs font-normal text-[#000000] ml-1"
            >
              Nombre de Usuario
            </label>
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-3 border border-[#F5F5F5]"
              style={{ backgroundColor: "#EDFEFF" }}
            >
              <img
                src="/assets/auth/icon-user.png"
                alt="Usuario"
                className="w-4 h-5 object-contain flex-shrink-0"
              />
              <input
                id="username"
                type="text"
                placeholder=""
                value={formData.username || ""}
                onChange={(e) => handleChange("username", e.target.value)}
                required
                className="flex-1 bg-transparent outline-none text-slate-700 placeholder-slate-300 text-base"
                style={{ WebkitBoxShadow: "0 0 0 1000px #EDFEFF inset" }}
              />
            </div>
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="email"
              className="text-xs font-normal text-[#000000] ml-1"
            >
              Email
            </label>
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-3 border lg:border-[#F5F5F5] border-[#D9D9D9]"
              style={{ backgroundColor: "#FEFEFE" }}
            >
              <img
                src="/assets/auth/email-register.png"
                alt="Usuario"
                className="w-4 h-4 object-contain flex-shrink-0"
              />
              <input
                id="email"
                type="email"
                placeholder=""
                value={formData.email || ""}
                onChange={(e) => handleChange("email", e.target.value)}
                required
                className="flex-1 bg-transparent outline-none text-slate-700 placeholder-[#727272] text-base"
                style={{ WebkitBoxShadow: "0 0 0 1000px #FEFEFE inset" }}
              />
            </div>
          </div>

          {/* Contraseña */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-xs font-normal text-[#000000] ml-1"
            >
              Contraseña
            </label>
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-3 border lg:border-[#F5F5F5] border-[#D9D9D9]"
              style={{ backgroundColor: "#FEFEFE" }}
            >
              <img
                src="/assets/auth/icon-password.png"
                alt="Usuario"
                className="w-3 h-4 object-contain flex-shrink-0"
              />
              <input
                id="password"
                type="password"
                placeholder="...................."
                value={formData.password || ""}
                onChange={(e) => handleChange("password", e.target.value)}
                required
                className="flex-1 bg-transparent outline-none text-slate-700 placeholder-[#727272] text-base"
                style={{ WebkitBoxShadow: "0 0 0 1000px #FEFEFE inset" }}
              />
            </div>
          </div>

          {/* Botón */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-2 lg:bg-[#009AD0] bg-[#00C5D0] hover:opacity-80  text-white font-bold text-sm tracking-widest uppercase rounded-full py-4 transition-all duration-200 shadow-sm"
          >
            {isLoading ? "Cargando..." : "Registrarme"}
          </button>
        </form>

        {/* Link login */}
        <div className="lg:mt-8 mt-4 text-sm font-normal text-[#000000] flex gap-1 justify-center">
          <span>¿Ya tienes una cuenta?</span>
          <a
            href="/login"
            className="lg:text-[#009AD0] text-[#00C5D0] font-bold hover:underline transition-all text-sm"
          >
            Inicia sesión
          </a>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage
