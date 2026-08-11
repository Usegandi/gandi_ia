import React, { useEffect, useRef, useState } from "react";
import AppPage from "../../components/layout/AppPage";
import { User, Mail, Calendar, Shield, LogOut, Camera } from "lucide-react";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary";

const MyAccount: React.FC = () => {
  const { user, logout, loading, refreshUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({ first_name: "", last_name: "", bio: "" });

  useEffect(() => {
    if (user) {
      setForm({
        first_name: user.first_name ?? "",
        last_name: user.last_name ?? "",
        bio: user.bio ?? "",
      });
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    window.location.href = "/login";
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Seleccioná un archivo de imagen válido.");
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const body = new FormData();
      body.append("avatar", file);
      await api.patch("/users/me/", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshUser();
    } catch (err) {
      console.error("Avatar upload failed:", err);
      setError("No se pudo actualizar la foto de perfil. Intentá de nuevo.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemoveAvatar = async () => {
    setUploading(true);
    setError(null);
    setSuccess(false);
    try {
      const body = new FormData();
      body.append("remove_avatar", "true");
      await api.patch("/users/me/", body, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      await refreshUser();
    } catch (err) {
      console.error("Avatar remove failed:", err);
      setError("No se pudo quitar la foto de perfil.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveProfile = async () => {
    setSaving(true);
    setError(null);
    setSuccess(false);
    try {
      await api.patch("/users/me/", form);
      await refreshUser();
      setSuccess(true);
    } catch (err) {
      console.error("Profile update failed:", err);
      setError("No se pudo guardar los cambios. Revisá los campos e intentá de nuevo.");
    } finally {
      setSaving(false);
    }
  };

  const isDirty =
    user &&
    (form.first_name !== (user.first_name ?? "") ||
      form.last_name !== (user.last_name ?? "") ||
      form.bio !== (user.bio ?? ""));

  if (loading) {
    return <AppPage loading />;
  }

  return (
    <AppPage
      maxWidth="sm"
      title="Mi Cuenta"
      subtitle="Gestiona tu información personal y preferencias."
    >
        {error && (
          <div className="mb-6 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-600">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-6 rounded-xl border border-green-100 bg-green-50 px-4 py-3 text-sm text-green-700">
            Cambios guardados correctamente.
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="md:col-span-1">
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xl shadow-slate-200/50 flex flex-col items-center text-center">
              <div className="relative mb-6 group">
                <button
                  type="button"
                  onClick={handleAvatarClick}
                  disabled={uploading}
                  className="w-32 h-32 rounded-3xl bg-brand-primaryPastel border border-brand-primary/10 overflow-hidden flex items-center justify-center disabled:opacity-60"
                  title="Cambiar foto de perfil"
                >
                  {user?.avatar_url ? (
                    <img
                      src={user.avatar_url}
                      alt={user.first_name || user.username}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-16 h-16 text-brand-primary" />
                  )}
                  {uploading && (
                    <span className="absolute inset-0 bg-white/70 flex items-center justify-center">
                      <span className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-brand-primary" />
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleAvatarClick}
                  disabled={uploading}
                  className="absolute -bottom-2 -right-2 p-3 bg-white rounded-2xl shadow-lg border border-slate-100 text-slate-500 hover:text-brand-primary transition-all"
                  title="Cambiar foto"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleAvatarChange}
                />
              </div>

              <h2 className="text-2xl font-black text-slate-900 mb-1">
                {user?.first_name} {user?.last_name}
              </h2>
              <p className="text-slate-400 font-bold text-xs uppercase tracking-[0.2em] mb-2">
                @{user?.username}
              </p>
              <p className="text-xs text-slate-400 mb-6">Hacé clic en la foto para cambiarla</p>

              <div className="w-full pt-6 border-t border-slate-50 flex flex-col gap-3">
                {user?.avatar_url && (
                  <button
                    type="button"
                    onClick={handleRemoveAvatar}
                    disabled={uploading}
                    className="w-full py-3 px-6 text-sm text-slate-500 font-semibold rounded-2xl hover:bg-slate-50 disabled:opacity-50"
                  >
                    Quitar foto
                  </button>
                )}
                <button
                  onClick={handleLogout}
                  className="w-full py-4 px-6 bg-red-50 text-red-500 font-bold rounded-2xl hover:bg-red-100 transition-all flex items-center justify-center gap-3"
                >
                  <LogOut className="w-4 h-4" />
                  Cerrar Sesión
                </button>
              </div>
            </div>
          </div>

          <div className="md:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <div className="flex items-center justify-between gap-4 mb-8 flex-wrap">
                <h3 className="text-xl font-extrabold text-slate-900 flex items-center gap-3">
                  <div className="p-2 bg-brand-primaryPastel/10 rounded-xl">
                    <Shield className="w-5 h-5 text-brand-primary" />
                  </div>
                  Información Personal
                </h3>
                <button
                  type="button"
                  onClick={handleSaveProfile}
                  disabled={saving || !isDirty}
                  className="bg-brand-primary text-white font-semibold px-5 py-2.5 rounded-full text-sm hover:opacity-90 disabled:opacity-40 transition"
                >
                  {saving ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <label className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Username
                  </span>
                  <div className="flex items-center gap-3 text-slate-500 font-semibold text-sm px-1">
                    <User className="w-4 h-4 text-slate-400 shrink-0" />
                    {user?.username}
                  </div>
                </label>
                <label className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Email
                  </span>
                  <div className="flex items-center gap-3 text-slate-500 font-semibold text-sm px-1">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                    {user?.email}
                  </div>
                </label>
                <label className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Nombre
                  </span>
                  <input
                    className={inputClass}
                    value={form.first_name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, first_name: e.target.value }));
                      setSuccess(false);
                    }}
                    placeholder="Tu nombre"
                  />
                </label>
                <label className="space-y-1.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Apellido
                  </span>
                  <input
                    className={inputClass}
                    value={form.last_name}
                    onChange={(e) => {
                      setForm((prev) => ({ ...prev, last_name: e.target.value }));
                      setSuccess(false);
                    }}
                    placeholder="Tu apellido"
                  />
                </label>
                <label className="space-y-1.5 sm:col-span-2">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Miembro desde
                  </span>
                  <div className="flex items-center gap-3 text-slate-500 font-semibold text-sm px-1">
                    <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                    {user?.date_joined
                      ? new Date(user.date_joined).toLocaleDateString("es-AR")
                      : "—"}
                  </div>
                </label>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm">
              <h3 className="text-xl font-extrabold text-slate-900 mb-6 flex items-center gap-3">
                <div className="p-2 bg-brand-primaryPastel/10 rounded-xl">
                  <User className="w-5 h-5 text-brand-primary" />
                </div>
                Biografía Profesional
              </h3>
              <textarea
                className={`${inputClass} min-h-[120px] resize-y`}
                value={form.bio}
                onChange={(e) => {
                  setForm((prev) => ({ ...prev, bio: e.target.value }));
                  setSuccess(false);
                }}
                placeholder="Contale al mundo quién sos para mejorar tus resultados."
                maxLength={500}
              />
              <p className="mt-2 text-xs text-slate-400 text-right">{form.bio.length}/500</p>
            </div>
          </div>
        </div>
    </AppPage>
  );
};

export default MyAccount;
