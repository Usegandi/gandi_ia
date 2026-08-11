import { useState } from "react";
import contact from "../../../public/assets/icons/contact-icon.png";
import gandiIa from "../../../public/assets/icons/gandi-ia.png";
import AppPage from "../../components/layout/AppPage";
type Canal = "Mail" | "Whatsapp/Telegram" | "Linkedin" | "RR.SS." | "Web";

const canales: Canal[] = [
  "Mail",
  "Whatsapp/Telegram",
  "Linkedin",
  "RR.SS.",
  "Web",
];
const anchoCanal: Record<Canal, string> = {
  Mail: "w-[100px]",
  "Whatsapp/Telegram": "w-[206px]",
  Linkedin: "w-[124px]",
  "RR.SS.": "w-[114px]",
  Web: "w-[98px]",
};

const ContactPage = () => {
  const [canalActivo, setCanalActivo] = useState<Canal>("Mail");
  const [mensaje, setMensaje] = useState("");
  const [, setMensajeIA] = useState<string | null>(null);
  const [estadoIA, setEstadoIA] = useState<
    "idle" | "pensando" | "escribiendo" | "listo"
  >("idle");

  const handleGenerarMensaje = async () => {
    if (!mensaje.trim()) return;

    setEstadoIA("pensando");
    setMensajeIA(null);

    await new Promise((resolve) => setTimeout(resolve, 1500));
    setEstadoIA("escribiendo");
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setEstadoIA("listo");
  };

  return (
    <AppPage
      maxWidth="msm"
      className="py-12"
      backTo="/opportunities"
      backLabel="Volver"
      title={
        <>
          <div className="text-center w-[980px]">
            Inicia la conversación,{" "}
            <span className="bg-gradient-to-r from-[#00C5D0] via-[#31AADB] to-[#B616C2] bg-clip-text text-transparent">
              rompe el hielo.
            </span>
          </div>
        </>
      }
      subtitle={<div className="">
        <p className="font-light text-lg text-center">
          Selecciona un contacto de tu lista de{" "}
          <span className="font-semibold">Oportunidades</span>, elije el canal
          que prefieras para el envío y redacta tu
          <br />
          mensaje con ayuda de IA.
        </p>
      </div>}
    >
      <div className="flex">
        <div className="flex items-center gap-4 justify-center">
          <img src={contact} className="w-[30px] h-[30px]" alt="" />
          <p className="text-brand-textPrimary text-sm">Contacto:</p>
        </div>
        <div className="flex gap-6 w-3/4 justify-center items-center">
          <span className="bg-[#F5F5F5] rounded-full w-[50px] h-12 flex justify-center items-center font-bold text-lg">
            B
          </span>
          <h1 className="text-lg font-bold">Empresa B nombre de la empresa</h1>
        </div>
      </div>
      <div>
        <ul className="flex gap-4 justify-center">
          {canales.map((canal) => (
            <li key={canal}>
              <button
                onClick={() => setCanalActivo(canal)}
                className={`${anchoCanal[canal]} h-[28px] rounded-full text-sm font-bold transition-colors cursor-pointer ${
                  canalActivo === canal
                    ? "bg-brand-textPrimary text-white"
                    : "border border-brand-textPrimary  bg-[#EAF1FF] hover:bg-brand-textPrimary/10"
                }`}
              >
                {canal}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-4 bg-white rounded-3xl px-6 h-[110px] flex items-center justify-between border border-[#D9D9D9] shadow-[-2px_-2px_90px_90px_rgba(8,50,135,0.10)]">
        <input
          type="text"
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleGenerarMensaje()}
          placeholder="¿Qué quieres comunicar?"
          className="flex-1 bg-transparent outline-none text-lg font-bold placeholder:text-lg placeholder:text-black placeholder:font-light"
        />
        <button
          onClick={handleGenerarMensaje}
          className="flex items-center gap-2 cursor-pointer justify-center"
        >
          <span className="text-brand-textSecondary text-sm mt-2">
            GANDI IA
          </span>
          <img src={gandiIa} alt="IA" className="w-12 h-12" />
        </button>
      </div>

      {estadoIA !== "idle" && (
        <div className="flex flex-col gap-4 items-center mt-6">
          <div className="w-[686px] flex flex-col gap-1">
            {(estadoIA === "pensando" || estadoIA === "escribiendo") && (
              <>
                <p className="text-sm text-gray-400 italic">
                  {estadoIA === "pensando"
                    ? "Pensando..."
                    : "Escribiendo el mensaje..."}
                </p>
                <div className="h-px bg-gray-300 w-full" />
              </>
            )}

            {estadoIA === "listo" && (
              <div>
                <p className="text-sm text-gray-400 italic">
                  Escribiendo el mensaje...
                </p>
                <div className="h-px bg-gray-300 w-full" />
                <div className="mt-4">
                  <p className="text-lg text-gray-700">Hola (Nombre),</p>
                  <br />
                  <p className="text-lg text-gray-700">
                    Texto del mensaje lorem ipsum mensaje lorem ipsum mensaje
                    lorem ipsum del mensaje lorem ipsum mensaje lorem ipsum
                    mensaje lorem ipsum del mensaje lorem ipsum mensaje lorem
                    ipsum mensaje lorem ipsum del mensaje lorem ipsum mensaje
                    lorem ipsum mensaje lorem ipsum.
                  </p>
                  <br />
                  <p className="text-lg text-gray-700">Saludos cordiales,</p>
                  <p className="text-lg font-bold">
                    Nombre y Apellido del Usuario
                  </p>
                  <p className="text-lg font-bold">Rol activo del Usuario</p>
                </div>
              </div>
            )}
          </div>

          {estadoIA === "listo" && (
            <div className="flex w-full justify-end gap-4 mt-4">
              <button
                onClick={() => {
                  setEstadoIA("idle");
                  setMensajeIA(null);
                  setMensaje("");
                }}
                className="w-[197px] h-[47px] flex justify-center items-center text-sm border border-brand-textPrimary text-white rounded-full bg-brand-textPrimary font-bold cursor-pointer hover:bg-brand-textPrimary/90"
              >
                CANCELAR
              </button>
              <button className="w-[197px] h-[47px] flex justify-center items-center text-sm bg-brand-textSecondary text-white rounded-full font-bold cursor-pointer hover:bg-[#00B0BB]">
                CONTINUAR
              </button>
            </div>
          )}
        </div>
      )}
    </AppPage>
  );
};

export default ContactPage;
