import React from 'react';

interface GandiLogoProps {
  className?: string;
  size?: number;
}

/**
 * Refined GandiLogo component for a more precise match with the reference image.
 * Symmetrical orbit and stylized sparkle in the center.
 */
const GandiLogo: React.FC<GandiLogoProps> = ({ className = '', size = 64 }) => {
  return (
    <div className={`inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        {/* Deep Blue Circle */}
        <circle cx="50" cy="50" r="46" fill="#003B8E" />
        
        {/* Orbit / G-Shape - Symmetrical and clean */}
        <path
          d="M74 34C79 40 81 47 81 53.5C81 70.3 67.3 84 50.5 84C33.7 84 20 70.3 20 53.5C20 36.7 33.7 23 50.5 23C58 23 65 25.5 70.5 30"
          stroke="white"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
        />
        
        {/* Center Sparkle - Longer vertical line, more elegant */}
        <path
          d="M50.5 38V69M37 53.5H64"
          stroke="white"
          strokeWidth="7"
          strokeLinecap="round"
        />
        
        {/* Accent dot at the top right end of the G orbit */}
        <circle cx="73" cy="27" r="4.5" fill="white" />
      </svg>
    </div>
  );
};

export default GandiLogo;
