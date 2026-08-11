import React from "react";

interface StatItem {
  icon: string;
  label: string;
  value: number;
  badge?: string;
}

interface StatsGridProps {
  stats: StatItem[];
  rolesCard: React.ReactNode;
}

const StatsGrid: React.FC<StatsGridProps> = ({ stats, rolesCard }) => {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:mt-6">
      {stats.map(({ icon, label, value, badge }) => (
        <div
          key={label}
          className="flex flex-col bg-white h-[158px] w-[176px] md:w-auto md:py-5 md:px-7 px-4 py-4 rounded-[34px] shadow-[0px_4px_10px_0px_#00000040] flex-1"
        >
          <div className="flex w-full justify-between items-center">
            <span className="bg-[#EDFEFF] rounded-full w-[38px] h-[38px] md:w-[46px] md:h-[48px] flex justify-center items-center">
              <img className="md:w-auto w-[19px]" src={icon} alt={label} />
            </span>
            {badge && (
              <span className="hidden md:inline-block bg-[#f2fcfd] rounded-2xl px-4 py-1 text-sm text-brand-textPrimary">
                {badge}
              </span>
            )}
          </div>

          <div className="flex flex-1 items-center justify-between gap-3 min-w-0">
            <div className="min-w-0">
              <p className="text-brand-textPrimary font-bold text-sm">
                {label}
              </p>
              <p className="text-brand-textPrimary font-bold h-10 text-[36px] flex items-cente">
                {value}
              </p>
            </div>
          </div>
        </div>
      ))}
      <div className="md:hidden">{rolesCard}</div>
    </div>
  );
};

export default StatsGrid;
