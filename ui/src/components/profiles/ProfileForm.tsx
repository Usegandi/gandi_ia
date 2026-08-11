import React, { useState, useRef, useEffect } from "react";
import api from "../../services/api";
import { X } from "lucide-react";
import RolBlue from "../../../public/assets/icons/ItemsRol/rol_user_blue.png";
import type { Profile } from "../../hooks/useProfiles";

interface ProfileFormProps {
  profile?: Profile;
  onCancel: () => void;
  onSuccess: () => void;
}

const ProfileForm: React.FC<ProfileFormProps> = ({
  profile,
  onCancel,
  onSuccess,
}) => {

  const formRef = useRef<HTMLDivElement>(null);
  const isEditing = Boolean(profile);
  const [title, setTitle] = useState(profile?.title ?? "");
  const [description, setDescription] = useState(profile?.description ?? "");
  const [skillInput, setSkillInput] = useState("");
  const [skills, setSkills] = useState<string[]>(
    profile?.skills?.map((skill) => skill.name) ?? [],
  );
  const [loading, setLoading] = useState(false);

    useEffect(() => {
    formRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "center",
    });
  }, []);

  const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && skillInput.trim()) {
      e.preventDefault();
      if (!skills.includes(skillInput.trim())) {
        setSkills([...skills, skillInput.trim()]);
      }
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setSkills(skills.filter((s) => s !== skillToRemove));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    let finalSkills = [...skills];
    const trimmedInput = skillInput.trim();

    if (trimmedInput && !finalSkills.includes(trimmedInput)) {
      finalSkills.push(trimmedInput);
    }

    if (!title.trim() || !description.trim() || finalSkills.length === 0)
      return;

    setLoading(true);
    try {
      const payload = {
        title: title.trim(),
        description: description.trim(),
        skill_names: finalSkills,
      };
      if (isEditing && profile) {
        await api.patch(`/profiles/${profile.id}/`, payload);
      } else {
        await api.post("/profiles/", payload);
      }
      onSuccess();
    } catch (error) {
      console.error("Error saving profile:", error);
      alert(
        isEditing
          ? "Error al actualizar el rol"
          : "Error al crear el perfil profesional",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div ref={formRef} className="bg-white w-[473px] rounded-3xl p-8 flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <img src={RolBlue} alt="" />
        <button onClick={onCancel} className="cursor-pointer">
          <X color="#083287" />
        </button>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-brand-textPrimary font-bold">
            Titulo del Rol
          </label>
          <input
            className="h-[38px] bg-[#F5F5F5] border border-[#BCBBBB] rounded-full text-xs px-3 outline-none"
            type="text"
            placeholder="Ej: Senior Frontender; Especialista SEO; Startup Founder"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-brand-textPrimary font-bold">
            Habilidades (Presione Enter)
          </label>
          <input
            className="h-[38px] bg-[#F5F5F5] border border-[#BCBBBB] rounded-full text-xs px-3 outline-none"
            type="text"
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            placeholder="Ej: React; TypeScript; Analytics, Management"
            onKeyDown={handleAddSkill}
          />
          {skills.length > 0 ? (
            <div className="flex flex-wrap gap-3 ">
              {skills.map((skill, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-[#EDFEFF] px-3 rounded-full"
                >
                  <span className="text-xs font-light">{skill}</span>

                  <button
                    type="button"
                    className="text-brand-textPrimary font-semibold cursor-pointer mt-1"
                    onClick={() => {
                      removeSkill(skill);
                    }}
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <em className="text-gray-400 text-[10px] pl-2">
              Agrega al menos una habilidad para comenzar.
            </em>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-brand-textPrimary font-bold">
            Descripción
          </label>
          <textarea
            className="min-h-[88px] bg-[#F5F5F5] border border-[#BCBBBB] rounded-2xl text-xs px-3 py-2 outline-none resize-y"
            placeholder="Contá brevemente tu experiencia, enfoque y tipo de proyectos que buscás."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-4 mt-2 ">
          <button
            className=" w-[137px] h-[47px] flex justify-center items-center bg-[#083287] font-semibold text-white rounded-full cursor-pointer hover:bg-blue-800"
            type="submit"
            disabled={
              loading ||
              !title.trim() ||
              !description.trim() ||
              (skills.length === 0 && !skillInput.trim())
            }
          >
            {loading
              ? isEditing
                ? "Guardando..."
                : "Creando..."
              : isEditing
                ? "Guardar cambios"
                : "Crear rol"}
          </button>
          <button
            className=" w-[137px] h-[47px] flex justify-center items-center bg-brand-textSecondary font-semibold text-white rounded-full cursor-pointer hover:bg-[#00B0BB]"
            onClick={onCancel}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfileForm;
