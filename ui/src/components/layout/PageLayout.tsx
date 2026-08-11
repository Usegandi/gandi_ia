import React, { ReactNode } from "react"
import PageHeader from "./PageHeader"

export type PageMaxWidth = "sm" | "md" | "msm" | "xl" | "lg"

const MAX_WIDTH_CLASS: Record<PageMaxWidth, string> = {
  sm: "max-w-4xl",
  msm: "max-w-[968px]",
  md: "max-w-5xl",
  xl: "max-w-6xl",
  lg: "max-w-5xl",
}

interface PageLayoutProps {
  children: ReactNode
  title?: ReactNode
  subtitle?: ReactNode
  badge?: ReactNode
  actions?: ReactNode
  backTo?: string
  onBack?: () => void
  backLabel?: string
  icon?: ReactNode
  tone?: "default" | "light"
  maxWidth?: PageMaxWidth
  variant?: "default" | "gradient"
  showHeader?: boolean
  animated?: boolean
  className?: string
  contentClassName?: string
}

/** Standard inner page shell: width, spacing, and optional header. */
const PageLayout: React.FC<PageLayoutProps> = ({
  children,
  title,
  subtitle,
  badge,
  actions,
  backTo,
  backLabel,
  onBack,
  icon,
  tone = "default",
  maxWidth = "xl",
  variant = "default",
  showHeader = true,
  animated = false,
  className = "",
  contentClassName = "",
}) => {
  const widthClass = MAX_WIDTH_CLASS[maxWidth]
  const animationClass = animated
    ? "animate-in fade-in slide-in-from-bottom-4 duration-700"
    : ""
  const hasHeader =
    showHeader && (title || subtitle || badge || actions || backTo || onBack)

  const inner = (
    <div
      className={`${widthClass} mx-auto w-full flex flex-col gap-6 ${animationClass} ${className}`}
    >
      {hasHeader && (
        <PageHeader
          title={title}
          subtitle={subtitle}
          badge={badge}
          actions={actions}
          backTo={backTo}
          onBack={onBack}
          backLabel={backLabel}
          icon={icon}
          tone={tone}
        />
      )}
      <div className={`flex flex-col gap-6 ${contentClassName}`.trim()}>
        {children}
      </div>
    </div>
  )

  if (variant === "gradient") {
    return (
      <div className="-mx-6 -mt-8 -mb-8 min-h-[calc(100%+4rem)] bg-dashboard-gradient px-6 py-8">
        {inner}
      </div>
    )
  }

  return inner
}

export default PageLayout
