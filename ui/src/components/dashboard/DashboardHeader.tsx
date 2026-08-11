import { useEffect, useRef, useState } from "react";
import { Search, ChevronDown } from "lucide-react";
import network from "../../../public/assets/icons/prospect-network.png";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

const getInitials = (firstName?: string, username?: string) => {
  const source = firstName?.trim() || username?.trim() || "U";
  return source.charAt(0).toUpperCase();
};

const DashboardHeader: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // const handleLogout = () => {
  //   setMenuOpen(false);
  //   logout();
  //   window.location.href = "/login";
  // };

  return (
    <header className="flex pl-6 pr-3 items-center border-b border-b-gray-300 justify-between w-full h-20">
      <button type="button" onClick={()=>navigate("/scrapers")} className="flex justify-between h-12 items-center border border-gray-400 rounded-3xl w-[730px] px-4 gap-1">
        <div className="flex items-center gap-2 w-full">
          <Search size={22} strokeWidth={1} color="#b8b8b8" />
          <input
            type="search"
            placeholder="Buscar oportunidades..."
            className="outline-none bg-transparent w-full"
          />
        </div>
        <img className="w-5 h-5" src={network} alt="" />
      </button>

      <div className="flex items-center gap-4 h-20">
        {user !== null && (
          <div className="w-[130px] h-[27px] flex items-center justify-center gap-1  rounded-[34px] text-[13px] bg-[linear-gradient(90deg,_#00C5D0_18.08%,_#083287_116.15%)]">
            <span className="font-medium text-white">Creditos:</span>
            <span className="text-white">{user.credits}/100</span>
          </div>
        )}

        <div className="relative" ref={menuRef}>
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2"
            // aria-expanded={menuOpen}
            // aria-haspopup="menu"
          >
            <ChevronDown
              size={25}
              className={`text-brand-textPrimary transition-transform`}
            />
            <span className="flex items-center justify-center bg-brand-textPrimary w-12 h-12 rounded-full">
              {user?.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.first_name || user.username}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-white font-bold text-lg">
                  {getInitials(user?.first_name, user?.username)}
                </span>
              )}
            </span>
          </button>

          {/* {menuOpen && user && (
            <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-100 bg-slate-50/80">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {user.first_name} {user.last_name}
                </p>
                <p className="text-xs text-slate-500 truncate">@{user.username}</p>
              </div>
              <div className="py-1">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/me");
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                >
                  <User size={16} className="text-slate-400" />
                  Mi cuenta
                </button>
                {user.is_staff && (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      navigate("/settings");
                    }}
                    className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
                  >
                    <Settings size={16} className="text-slate-400" />
                    Configuraciones
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50"
                >
                  <LogOut size={16} />
                  Cerrar sesión
                </button>
              </div>
            </div>
          )} */}
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
