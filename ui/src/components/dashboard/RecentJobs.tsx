import earth from "../../../public/assets/icons/Sidebar/Earth.png";
import star from "../../../public/assets/icons/ItemsDashboard/star-color.png";
import gear from "../../../public/assets/icons/ItemsDashboard/gear.png";
import location from "../../../public/assets/icons/ItemsDashboard/location.png";
import date from "../../../public/assets/icons/ItemsDashboard/date.png";
import { Link } from "react-router-dom";
import { DashboardJobResult } from "../../types/jobResult";

interface RecentJobsProps {
  jobs?: DashboardJobResult[];
}

const RecentJobs: React.FC<RecentJobsProps> = ({ jobs = [] }) => {
  return (
    <div
      className={`hidden bg-white rounded-[35px] p-6 md:flex flex-col shadow-[0px_4px_4px_0px_#00000040] ${
        jobs.length > 0 ? "min-h-[420px]" : "h-[370px]"
      }`}
    >
      <div className="flex items-center justify-between border-b pb-4 border-[#F0F0F0]">
        <div>
          <h1 className="text-brand-textPrimary font-bold">Oportunidades recientes</h1>
          <p className="text-brand-textPrimary text-sm">
            Los mejores candidatos basados en tus búsquedas.
          </p>
        </div>
        {jobs.length > 0 && (
          <Link to="/jobs" className="text-brand-textSecondary text-sm">
            Ver todos
          </Link>
        )}
      </div>

      {jobs.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full py-10">
          <img src={earth} alt="" />
          <p className="text-[#727272]">Aún no tienes prospecciones realizadas.</p>
          <Link to="/scrapers" className="text-brand-textPrimary font-bold">
            Iniciá tu primera búsqueda
          </Link>
        </div>
      ) : (
        <div className="flex flex-col">
          {jobs.slice(0, 4).map((job, index) => (
            <div
              key={job.id}
              className="flex items-center gap-4 py-6 border-b last:border-0 border-[#F0F0F0] rounded-lg px-3 hover:bg-slate-50/80"
            >
              <span className="w-12 h-12 bg-[#F5F5F5] rounded-full flex items-center justify-center text-[#727272] font-semibold text-lg">
                {String.fromCharCode(65 + index)}
              </span>
              <div className="flex flex-col gap-2 flex-1 min-w-0">
                <h3 className=" font-bold text-lg">{job.title}</h3>
                <div className="flex flex-wrap items-center gap-5 text-[12px] text-[#727272]">
                  <div className="flex items-center gap-2">
                    <img src={star} alt="" className="w-[19px] h-[19px]" />
                    <span className="bg-[#EEF2FF] text-[#083287] px-2 py-1 rounded-full font-bold">
                      {Math.round(job.match_score)}% match
                    </span>
                  </div>
                  {job.company && (
                    <div className="flex items-center gap-2">
                      <img src={gear} alt="" className="w-[17px] h-[17px]" />
                      <span className="text-xs font-semibold">{job.company}</span>
                    </div>
                  )}
                  {job.location && (
                    <div className="flex items-center gap-2">
                      <img src={location} alt="" className="h-[17px] w-[9px]" />
                      <span className="text-xs font-semibold">{job.location}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <img src={date} alt="" className="w-[17px] h-[17px]" />
                    <span className="text-xs font-semibold">
                      {new Date(job.created_at).toLocaleDateString("es-AR")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
          {jobs.length >= 4 && (
            <Link
              to="/jobs"
              className="text-brand-textSecondary text-sm flex justify-center items-center -mx-6 -mb-6 py-4 rounded-b-[35px] h-[70px] bg-[#EDFEFF] hover:underline"
            >
              Ver todos los resultados
            </Link>
          )}
        </div>
      )}
    </div>
  );
};

export default RecentJobs;
