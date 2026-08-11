import React, { ReactNode } from "react";
import { Link } from "react-router-dom";
import arrowBack from "../../../public/assets/icons/ItemsResults/arrow-back.png"

interface PageHeaderProps {
  title?: ReactNode;
  subtitle?: ReactNode;
  badge?: ReactNode;
  actions?: ReactNode;
  backTo?: string;
  onBack?: () => void;
  backLabel?: string;
  icon?: ReactNode;
  tone?: "default" | "light";
  className?: string;
}

const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  badge,
  actions,
  backTo,
  onBack,
  backLabel = "Volver",
  icon,
  tone = "default",
  className = "",
}) => {
  const isLight = tone === "light";
  const titleClass = "text-[40px]";
  const subtitleClass = "text-lg";

  return (
    <header className={`flex flex-col gap-4 ${className}`}>
      {(backTo || onBack) && (
        onBack ? (
          <button
            type="button"
            onClick={onBack}
            className={`inline-flex items-center gap-2 text-sm w-fit transition-colors mb-4 ${
              isLight ? "text-white/80 hover:text-white" : ""
            }`}
          >
            <img className="w-5 h-[9px]" src={arrowBack} alt="" />
            {backLabel}
          </button>
        ) : (
        <Link
          to={backTo!}
          className={`inline-flex items-center gap-2 text-sm w-fit transition-colors mb-4 ${
            isLight ? "text-white/80 hover:text-white" : ""
          }`}
        >
          <img className="w-5" src={arrowBack} alt="" />
          {backLabel}
        </Link>
        )
      )}

      <div className="flex flex-col md:flex-row justify-between gap-6">
        <div className="text-left min-w-0">
          {badge && <div className="mb-4">{badge}</div>}
          <div className="flex items-start gap-3">
            {icon && <div className="shrink-0 mt-1">{icon}</div>}
            <div className="min-w-0">
              {title ? <h1 className={titleClass}>{title}</h1> : null}
              {subtitle && <p className={subtitleClass}>{subtitle}</p>}
            </div>
          </div>
        </div>
        {actions && <div className="shrink-0 flex items-end gap-3">{actions}</div>}
      </div>
    </header>
  );
};

export default PageHeader;
