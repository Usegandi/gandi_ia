import React from "react"
import AuthCard from "../../components/auth/AuthCard"
import { useAuthForm } from "../../hooks/useAuthForm"
import { usePlatform } from "../../contexts/PlatformContext"
import defaultLogo from "../../../public/assets/icons/ISO GANDI.png"

const RecoverPage: React.FC = () => {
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
    <AuthCard title="">
      <div className="flex flex-col items-center w-full -mt-14 flex-1">
        <img
          src={logoSrc}
          alt={text("auth", "logo_alt")}
          className="w-12 h-12 object-contain"
          onError={() => setLogoSrc("/assets/auth/logo-auth.png")}
        />
        <h1 className="mt-4 text-2xl font-bold text-[#083287] text-center tracking-tight">
          {text("auth", "recover_title")}
        </h1>
        <form
          onSubmit={handleSubmit}
          className="w-full space-y-5 mt-12"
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
              Ingresa tu email
            </label>
            <div
              className="flex items-center gap-3 rounded-xl px-4 py-3 border border-[#F5F5F5]"
              style={{ backgroundColor: "#EDFEFF" }}
            >
              <input
                id="username"
                type="text"
                placeholder="tu@email.com"
                value={formData.username || ""}
                onChange={(e) => handleChange("username", e.target.value)}
                required
                className="flex-1 bg-transparent outline-none text-[#727272] placeholder-[#727272] text-base indent-6"
                style={{ WebkitBoxShadow: "0 0 0 1000px #EDFEFF inset" }}
              />
            </div>
          </div>

          {/* Botón + olvidaste contraseña */}
          <div className="pt-4 flex flex-col items-center gap-2 ">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full -mt-1 bg-[#009AD0] hover:opacity-80  text-white font-bold text-sm tracking-widest uppercase rounded-full py-4 transition-all duration-200 shadow-sm"
            >
              {isLoading ? "Cargando..." : "ENVIAR INSTRUCCIONES"}
            </button>
            <p className="text-sm text-[#000000] font-normal mt-3 text-center">
              Te enviaremos instrucciones para que reingreses tu contraseña.
            </p>
          </div>
        </form>

        <div className="-mt-6 pt-8 text-sm text-[#000000] font-normal flex gap-1.5">
          <span>¿Ya tienes una cuenta?</span>
          <a
            href="/login"
            className="text-[#009AD0] text-sm  font-bold hover:underline transition-all"
          >
            Inicia sesón
          </a>
        </div>
         <div className="pt-2 text-sm text-[#000000] font-normal flex gap-1.5 mt-14">
          <span>¿No tienes cuenta?</span>
          <a
            href="/register"
            className="text-[#009AD0] text-sm  font-bold hover:underline transition-all"
          >
            Registrate ahora
          </a>
        </div>
      </div>
    </AuthCard>
  )
}

export default RecoverPage
