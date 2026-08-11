import earth from "../../../public/assets/icons/ItemsDashboard/earth.png";
import check from "../../../public/assets/icons/ItemsDashboard/check.png";
import star from "../../../public/assets/icons/ItemsDashboard/star.png";
import foco from "../../../public/assets/icons/ItemsDashboard/foco.png";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import AppPage from "../../components/layout/AppPage";
import StatsGrid from "../../components/dashboard/StatsGrid";
import RecentJobs from "../../components/dashboard/RecentJobs";
import { DashboardJobResult } from "../../types/jobResult";
import RolesCard from "../../components/dashboard/RolesCard";
import api from "../../services/api";
import { useAuth } from "../../contexts/AuthContext";
import { usePlatform } from "../../contexts/PlatformContext";

interface DashboardStats {
  searches_count: number;
  active_searches: number;
  results_count: number;
  opportunities_count: number;
  projects_count: number;
}

interface DashboardProfile {
  id: number;
  title: string;
}

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { text } = usePlatform();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentJobs, setRecentJobs] = useState<DashboardJobResult[]>([]);
  const [profiles, setProfiles] = useState<DashboardProfile[]>([]);
  console.log("dashboard", profiles)

  const fetchDashboardData = useCallback(async () => {
    try {
      const response = await api.get("/profiles/dashboard/");
      setStats(response.data.stats);
      setRecentJobs(response.data.recent_jobs ?? []);
      setProfiles(response.data.profiles ?? []);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const displayName = useMemo(() => {
    if (user?.first_name) return user.first_name;
    if (user?.username) return user.username;
    return text("dashboard", "fallback_user_name");
  }, [user, text]);


  const statItems = useMemo(() => {
    if (!stats) return [];
    return [
      {
        icon: earth,
        label: "Búsquedas ejecutadas",
        value: stats.searches_count,
        badge: stats.active_searches > 0 ? `+${stats.active_searches} activa${stats.active_searches === 1 ? "" : "s"}` : undefined,
      },
      {
        icon: check,
        label: "Resultados",
        value: stats.results_count,
      },
      {
        icon: star,
        label: "Oportunidades guardadas",
        value: stats.opportunities_count,
      },
    ];
  }, [stats]);

  if (loading) {
    return <AppPage loading />;
  }

  return (
    <AppPage
      tone="light"
      maxWidth="msm"
      className="py-24"
      title={`¡Hola ${displayName}!`}
      subtitle={text("dashboard", "greeting_subtitle")}
      actions={
        <button
          className="bg-blue-900 text-white font-semibold text-sm px-8 py-3 rounded-full cursor-pointer hover:bg-blue-800"
          onClick={() => navigate("/scrapers")}
        >
          {text("dashboard", "new_search_button")}
        </button>
      }
    >
          <StatsGrid stats={statItems} rolesCard={<RolesCard roles={profiles.map((p) => ({ id: String(p.id), title: p.title }))}/>} />

          <RecentJobs jobs={recentJobs} />

          <div className="hidden md:grid grid-cols-2 gap-6 md:h-[369px]">
            <RolesCard roles={profiles.map((p) => ({ id: String(p.id), title: p.title }))} />
            <div className="bg-brand-textPrimary rounded-[35px] p-7 flex flex-col justify-between md:h-[369px] bg-[radial-gradient(circle_at_top_left,_#5B8AE9,_#1E3A8A_40%)] shadow-custom">
              <div className="flex flex-col">
                <div className="flex items-center gap-3">
                  <span className="bg-white p-2 rounded-full shadow-[-2px_10px_40px_#5B8AE9]">
                    <img src={foco} alt="" />
                  </span>
                  <h2 className="text-white font-bold">{text("dashboard", "insight_title")}</h2>
                </div>
                <p className="text-white font-bold mt-10">
                  {text("dashboard", "insight_body")}
                  <span className="block mt-4 text-white">
                    {profiles.length === 0
                      ? text("dashboard", "insight_no_profiles")
                      : text("dashboard", "insight_has_profiles")}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate(profiles.length === 0 ? "/profiles" : "/scrapers")}
                className="bg-[#00C5D0] text-white rounded-[34px] md:w-[210px] md:h-[47px] flex items-center justify-center font-semibold self-start cursor-pointer hover:bg-[#00B0BB]"
              >
                {profiles.length === 0
                  ? text("dashboard", "load_role_button")
                  : text("dashboard", "new_search_button")}
              </button>
            </div>
          </div>
    </AppPage>
  );
};

export default DashboardPage;
