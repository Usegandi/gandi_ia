import { useRef, useState } from "react";
import { X } from "lucide-react";
import pdfIcon from "../../../public/assets/icons/ItemsMyAccount/pdf-icon.png";

interface ResumeSectionProps {
  isUploading: boolean;
  setIsUploading: (value: boolean) => void;
}

interface CvFile {
  id: string;
  name: string;
}

const ResumeSection = ({ isUploading, setIsUploading }: ResumeSectionProps) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const sectionRef = useRef<HTMLDivElement>(null);
  const [cvFiles, setCvFiles] = useState<CvFile[]>([]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });

    try {
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const newCv: CvFile = {
        id: crypto.randomUUID(),
        name: file.name,
      };
      setCvFiles((prev) => [...prev, newCv]);
    } catch (err) {
      console.error(err);
    } finally {
      setIsUploading(false);
      e.target.value = "";
    }
  };

  const handleRemoveCv = (id: string) => {
    setCvFiles((prev) => prev.filter((cv) => cv.id !== id));
  };

  return (
    <div ref={sectionRef} className="flex flex-col items-center gap-10">
      <div className="flex gap-10">
        <div>
          <h1 className="text-[40px] text-white">Mi perfil</h1>
          <p className="text-lg text-white">
            Carga tus CV para poder conectar con prospectos alineados a tu
            experiencia y objetivo laboral.
          </p>
        </div>
        <button
          onClick={() => fileInputRef.current?.click()}
          className="rounded-full mt-10 cursor-pointer text-white text-sm bg-brand-textPrimary h-[47px] w-[137px] flex items-center justify-center font-bold"
        >
          + NUEVO CV
        </button>
      </div>

      <div className="flex flex-col gap-10 w-full">
        <div className="flex justify-center relative">
          {isUploading && <div className="fixed inset-0 bg-black/50 z-40" />}

          {isUploading ? (
            <div className="relative z-50 flex flex-col justify-center items-center w-[473px] h-[268px] bg-white rounded-4xl">
              <span className="h-[68px] w-[68px] rounded-full bg-[#08328780] flex justify-center items-center">
                <img src={pdfIcon} alt="pdf" className="w-[39px] h-[39px]" />
              </span>
              <h1 className="text-brand-textPrimary text-xl mt-4 font-bold">
                Cargando...
              </h1>
            </div>
          ) : cvFiles.length === 0 ? (
            <div
              onClick={() => fileInputRef.current?.click()}
              className="flex flex-col justify-center items-center w-[473px] h-[268px] border border-white rounded-4xl cursor-pointer"
            >
              <span className="bg-brand-textPrimary rounded-full p-3 text-white font-bold text-xl">
                CV
              </span>
              <h1 className="text-white text-lg mt-1 font-bold">
                Sube tu CV (en PDF)
              </h1>
            </div>
          ) : (
            <div className={cvFiles.length === 1 ? "flex justify-center" : "grid grid-cols-2 gap-6 w-full"}>
              {cvFiles.map((cv) => (
                <div
                  key={cv.id}
                  className="relative flex flex-col justify-center items-center w-[473px] h-[268px] bg-white rounded-4xl"
                >
                  <button
                    onClick={() => handleRemoveCv(cv.id)}
                    className="absolute top-5 right-5 cursor-pointer text-brand-textPrimary"
                  >
                    <X size={18} />
                  </button>
                  <span className="h-[68px] w-[68px] rounded-full bg-brand-textPrimary flex justify-center items-center">
                    <img
                      src={pdfIcon}
                      alt="pdf"
                      className="w-[39px] h-[39px]"
                    />
                  </span>
                  <h1 className="text-brand-textPrimary text-lg mt-4 font-bold">
                    {cv.name}
                  </h1>
                </div>
              ))}
            </div>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>
      </div>
    </div>
  );
};

export default ResumeSection;
