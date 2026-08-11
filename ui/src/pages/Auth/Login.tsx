import React from "react"
import AuthCard from "../../components/auth/AuthCard"
import { useAuthForm } from "../../hooks/useAuthForm"
import { usePlatform } from "../../contexts/PlatformContext"
import defaultLogo from "../../../public/assets/icons/ISO GANDI.png"

const LoginPage: React.FC = () => {
  const { config, text } = usePlatform()
  const [logoSrc, setLogoSrc] = React.useState(config.logo_url || "/assets/auth/logo-auth.png" || defaultLogo)

  React.useEffect(() => {
    setLogoSrc(config.logo_url || "/assets/auth/logo-auth.png" || defaultLogo)
  }, [config.logo_url])
  const { formData, isLoading, error, handleChange, handleSubmit } =
    useAuthForm({
      endpoint: "/users/login/",
      onSuccess: (data) => {
        localStorage.setItem("token", data.token)
        window.location.href = "/dashboard"
      },
    })

  return (
    <AuthCard
      title=""
      mobileGradient
    >
      <div className="flex flex-col items-center w-full -mt-14">
        <img
          src={logoSrc}
          alt={text("auth", "logo_alt")}
          className="w-12 h-12 object-contain hidden lg:block"
        />
        {/* Logo mobile — reemplaza la ruta */}
        <img
          src="/assets/auth/logo-mobile.png"
          alt={text("auth", "logo_alt")}
          className="block lg:hidden w-12 h-12 object-contain"
        />
        <h1 className="mt-4 lg:text-2xl text-[22px] lg:font-bold font-normal lg:text-[#083287] text-[#000000] text-center tracking-tight">
          {text("auth", "login_title")}
        </h1>
        <form
          onSubmit={handleSubmit}
          className="w-full space-y-5 mt-12 "
        >
          {error && (
            <div className="p-3.5 bg-red-50 text-red-500 rounded-xl text-[12px] border border-red-100 text-center font-medium">
              {error}
            </div>
          )}

          {/* Campo Usuario */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="username"
              className="text-[12px] font-normal text-[#000000] ml-1"
            >
              Usuario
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

          {/* Campo Contraseña */}
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="password"
              className="text-[12px] font-normal text-[#000000] ml-1"
            >
              Contraseña
            </label>
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-3 border lg:border-[#F5F5F5] border-[#D9D9D9]"
              style={{ backgroundColor: "#FEFEFE" }}
            >
              <img
                src="/assets/auth/icon-password.png"
                alt="Contraseña"
                className="w-3 h-5 object-contain flex-shrink-0"
              />
              <input
                id="password"
                type="password"
                placeholder="·················"
                value={formData.password || ""}
                onChange={(e) => handleChange("password", e.target.value)}
                required
                className="flex-1 bg-transparent outline-none text-slate-700 placeholder-slate-300 text-base"
                style={{ WebkitBoxShadow: "0 0 0 1000px #FEFEFE inset" }}
              />
            </div>
          </div>

          {/* Botón + olvidaste contraseña */}
          <div className="pt-4 flex flex-col items-center gap-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full lg:mt-2 mt-40 lg:bg-[#009AD0] bg-[#00C5D0] hover:opacity-80  text-white font-bold text-sm tracking-widest uppercase rounded-full py-4 transition-all duration-200 shadow-sm"
            >
              {isLoading ? "Cargando..." : "INICIAR SESIÓN"}
            </button>
            <a
              href="/recover-password"
              className="text-xs lg:text-[#009AD0] text-[#00C5D0] mt-1"
            >
              ¿Olvidaste tu contraseña?
            </a>
          </div>
        </form>

        <div className="mt-1 pt-8 text-sm text-[#000000] font-normal flex gap-1.5">
          <span>¿No tienes cuenta?</span>
          <a
            href="/register"
            className="lg:text-[#009AD0] text-[#00C5D0] text-sm  font-bold hover:underline transition-all"
          >
            Registrate ahora
          </a>
        </div>
      </div>
    </AuthCard>
  )
}

export default LoginPage
