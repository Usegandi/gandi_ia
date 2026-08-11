import React from "react";
import addPeople from "../../../public/assets/icons/user_filter_rol.png";
import { useProfiles } from "../../hooks/useProfiles";

interface ScraperFiltersProps {
  activeProfileId?: number;
  onChangeProfile: (profileId: number) => void;
}

const ScraperFilters: React.FC<ScraperFiltersProps> = ({
  activeProfileId,
  onChangeProfile,
}) => {
  const { profiles, loading } = useProfiles();

  return (
    <fieldset className="flex gap-4">
      <span className="bg-[#F5F5F5] rounded-full h-12 w-[46px] flex items-center justify-center">
        <img className="w-[16px] h-[21px]" src={addPeople} alt="" />
      </span>
      <div>
        <label className="font-bold text-[#727272] text-[13px]">
          MI ROL ACTIVO
        </label>
        {loading ? (
          <span className="text-sm text-gray-400">Cargando roles...</span>
        ) : profiles.length === 0 ? (
          <span className="text-sm text-red-400">Creá un rol primero</span>
        ) : (
          <div className="flex flex-col mt-2">
            {profiles.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => onChangeProfile(profile.id)}
                className={`text-lg text-left font-bold transition-colors ${
                  profile.id === activeProfileId
                    ? "text-brand-textPrimary"
                    : "text-brand-textPrimary/40 hover:text-brand-textPrimary/60"
                }`}
              >
                {profile.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </fieldset>
  );
};

export default ScraperFilters;
