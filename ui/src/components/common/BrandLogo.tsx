import React from "react";
import { Link } from "react-router-dom";
import { usePlatform } from "../../contexts/PlatformContext";

const DEFAULT_LOGO = "/assets/landing/logo.svg";

interface BrandLogoProps {
  className?: string;
  heightClass?: string;
  to?: string;
}

/** Brand mark: full logo with name (default) or custom icon + site name. */
const BrandLogo: React.FC<BrandLogoProps> = ({
  className = "",
  heightClass = "h-10",
  to,
}) => {
  const { config } = usePlatform();
  const [imgError, setImgError] = React.useState(false);

  const mark = (!config.logo_url || imgError) ? (
    <img
      src={DEFAULT_LOGO}
      alt={config.site_name}
      className={`w-auto ${heightClass} object-contain ${className}`}
    />
  ) : (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <img
        src={config.logo_url}
        alt={config.site_name}
        className={`${heightClass} w-10 object-contain shrink-0`}
        onError={() => setImgError(true)}
      />
      <span className="text-lg font-bold tracking-tight text-[#083287]">
        {config.site_name}
      </span>
    </div>
  );

  if (!to) return mark;

  return (
    <Link to={to} className="inline-flex hover:opacity-85 transition-opacity">
      {mark}
    </Link>
  );
};

export default BrandLogo;
