import React, { useState, useEffect } from "react"
import { useLocation } from "react-router-dom"
import AppPage from "../../components/layout/AppPage"
import ProfileForm from "../../components/profiles/ProfileForm"
import ConfirmDialog from "../../components/common/ConfirmDialog"
import RolBlue from "../../../public/assets/icons/ItemsRol/rol_user_blue.png"
import Trash from "../../../public/assets/icons/ItemsRol/icon_trash.png"
import RolWhite from "../../../public/assets/icons/ItemsRol/rol_user_add.png"
import { useProfiles, Profile, Skill } from "../../hooks/useProfiles"
import ResumeSection from "../../components/profiles/ResumeSection"

const ProfilesPage: React.FC = () => {
  const { profiles, loading, deleteProfile, refreshProfiles } = useProfiles()
  const [isAdding, setIsAdding] = useState(false)
  const [profileToDelete, setProfileToDelete] = useState<number | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const location = useLocation()

  useEffect(() => {
    if (location.state?.openForm) {
      setIsAdding(true)
    }
  }, [location.state])

  const handleDelete = async () => {
    if (profileToDelete === null) return
    setDeleting(true)
    const success = await deleteProfile(profileToDelete)
    setDeleting(false)
    if (!success) {
      alert("Error al eliminar el perfil")
      return
    }
    setProfileToDelete(null)
  }

  if (loading && profiles.length === 0) {
    return (
      <AppPage
        loading
        variant="gradient"
      />
    )
  }

  return (
    <AppPage
      maxWidth="msm"
      className="py-24"
      variant="gradient"
      overlay={
        <ConfirmDialog
          open={profileToDelete !== null}
          variant="danger"
          title="¿Eliminar este rol?"
          description="Se borrará el perfil profesional y sus habilidades asociadas. Esta acción no se puede deshacer."
          confirmLabel="Sí, eliminar"
          cancelLabel="Cancelar"
          loading={deleting}
          onConfirm={handleDelete}
          onCancel={() => !deleting && setProfileToDelete(null)}
        />
      }
    >
      <ResumeSection
        isUploading={isUploading}
        setIsUploading={setIsUploading}
      />
      <div className="flex flex-col mt-10">
        <div className="flex justify-center gap-5">
          <div className="w-[809px]">
            <h1 className="text-[40px] text-white">Mis Roles</h1>
            <p className="text-lg text-white">
              Si además de tu actividad principal, operas en otras funciones
              (por ejemplo: productor, técnico, coordinador, asesor,
              emprendedor, etc.), agrégalos para focalizar mejor tus búsquedas.
            </p>
          </div>
          <button
            onClick={() => setIsAdding(true)}
            className="rounded-full mt-10 cursor-pointer text-white text-sm bg-[#083287] h-[47px] w-[137px] flex items-center justify-center"
          >
            + NUEVO ROL
          </button>
        </div>
        <div className="mt-10">
          {profiles.length === 0 && !loading && !isAdding && (
            <div className="flex justify-center">
              <div className="flex flex-col justify-center items-center w-[473px] h-[268px] border border-white rounded-4xl">
                <img
                  src={RolWhite}
                  alt="Agregar rol"
                />
                <h1 className="text-white text-lg mt-1">
                  Aún no tienes Roles cargados.
                </h1>
                <button
                  onClick={() => setIsAdding(true)}
                  className="text-lg text-[#083287] font-bold cursor-pointer"
                >
                  Agrega un nuevo rol.
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      <div>
        {isAdding ? (
          <>
            <div className="fixed inset-0 bg-black/50 z-40" />
            <div className="relative z-50  flex justify-center">
              <ProfileForm
                onCancel={() => setIsAdding(false)}
                onSuccess={() => {
                  setIsAdding(false)
                  refreshProfiles()
                }}
              />
            </div>
          </>
        ) : (
          <div
            className={
              profiles.length === 1
                ? "flex justify-center"
                : "grid grid-cols-2 gap-6 w-full"
            }
          >
            {profiles.map((profile: Profile, index: number) => (
              <div
                key={profile.id}
                className="bg-white rounded-4xl shadow-md p-8 flex flex-col gap-6 w-[473px]"
              >
                <div className="flex flex-col gap-6">
                  <div className="flex justify-between">
                    <img
                      className="w-[26px] h-[27px]"
                      src={RolBlue}
                      alt="rol"
                    />
                    <div className="flex items-center gap-2">
                      <p
                        className={`text-xs ${
                          index === 0
                            ? "text-brand-textSecondary"
                            : "text-[#BCBBBB]"
                        }`}
                      >
                        {index === 0 ? "ACTIVO" : "INACTIVO"}
                      </p>
                      <div
                        className={`w-5 h-5 rounded-full ${
                          index === 0
                            ? "bg-[radial-gradient(circle_at_center,_#a5f3fc,_#22d3ee,_#06b6d4)] shadow-[0_0_10px_rgba(34,211,238,0.8)]"
                            : "bg-[#BCBBBB]"
                        }`}
                      />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold text-brand-textPrimary">
                    {profile.title}
                  </h2>
                    {profile.description?.trim() && (
                      <div>
                        <p className="text-[11px] uppercase tracking-wide font-semibold text-brand-textPrimary mb-2">
                          Descripción
                        </p>
                        <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                          {profile.description}
                        </p>
                      </div>
                    )}
                  <div>
                    <p className="font-semibold text-sm text-brand-textPrimary">
                      Habilidades
                    </p>
                    <div className="flex flex-wrap gap-2 mt-4">
                      {profile.skills?.map((skill: Skill) => (
                        <span
                          key={skill.id}
                          className="flex items-center justify-center bg-[#EDFEFF] px-6 py-1 rounded-full text-xs"
                        >
                          {skill.name}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-center justify-between mt-3">
                    <span className="text-xs">Creado el 25/03/2023</span>
                    <div className="flex items-center gap-2">
                      <p className="text-xs">Eliminar Rol</p>
                      <button
                        onClick={() => setProfileToDelete(profile.id)}
                        className="cursor-pointer"
                      >
                        <img
                          src={Trash}
                          alt="Eliminar rol"
                        />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex gap-4 items-center mt-24">
        <span className="rounded-full w-[50px] h-[50px] flex justify-center items-center bg-brand-textPrimary text-[24px] font-black text-white">
          in
        </span>
        <p className="text-white font-bold">
          Perfil en Linkedin:{" "}
          <span className="font-normal">
            https://www.linkedin.com/in/tuperfil/
          </span>
        </p>
      </div>
    </AppPage>
  )
}

export default ProfilesPage
