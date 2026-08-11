import React, { ReactNode } from "react"

interface AuthCardProps {
  children: ReactNode
  title?: string
  subtitle?: string
  mobileGradient?: boolean
}

/**
 * Refined AuthCard component for a "pixel-perfect" match.
 * Features a soft, premium shadow and exactly 2rem (4xl) rounding as seen in the design.
 */
const AuthCard: React.FC<AuthCardProps> = ({
  children,
  title,
  subtitle,
  mobileGradient,
}) => {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-white p-4 font-sans">
      {/* Degradado solo en mobile */}
      {mobileGradient && (
        <div
          className="absolute inset-0 lg:hidden z-0"
          style={{
            background:
              "linear-gradient(135deg, #00C5D0 0%, #628EE6 50%, #B616C2 100%)",
          }}
        />
      )}
      <div className="relative z-10 w-full max-w-[368px] min-h-[727px] lg:max-w-[468px] lg:min-h-[590px] bg-white border border-slate-50 rounded-4xl shadow-lg p-10 md:p-14 flex flex-col items-center">
        {title && (
          <h1 className="mt-8 text-[22px] font-bold text-slate-800 text-center tracking-tight">
            {title}
          </h1>
        )}
        {subtitle && (
          <p className="mt-2 text-slate-400 text-sm text-center font-medium">
            {subtitle}
          </p>
        )}

        <div className="w-full mt-12 flex flex-col items-center">
          {children}
        </div>
      </div>
    </div>
  )
}

export default AuthCard
