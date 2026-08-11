import React from "react"

interface SEOLayoutProps {
  title: string
  description: string
  children: React.ReactNode
}

const SEOLayout: React.FC<SEOLayoutProps> = ({
  title,
  description,
  children,
}) => {
  return (
    <div className="min-h-screen">
      <h1 className="sr-only">{title}</h1>
      <p className="sr-only">{description}</p>
      {children}
    </div>
  )
}

export default SEOLayout
